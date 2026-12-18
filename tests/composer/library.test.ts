import { legacySections } from './legacy-fixtures.js';
import { describe, expect, it } from 'vitest';
import {
  BrowserProjectLibrary,
  parseProjectLibrary,
  projectLibraryKey,
  legacyProjectKey,
  type LibraryStorage,
} from '../../src/composer/lib/library.js';
import {
  exampleProject,
  exampleSongProject,
} from '../../src/composer/example.js';
import { serializeProject } from '../../src/composer/lib/project.js';

function setup() {
  const data = new Map<string, string>();
  let sequence = 0;
  let date = 0;
  const storage: LibraryStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
  const library = new BrowserProjectLibrary(
    storage,
    () => `project-${++sequence}`,
    () => new Date(Date.UTC(2026, 9, 9, 12, 0, date++)).toISOString(),
  );
  return { data, storage, library };
}

describe('browser project library', () => {
  it('creates independent songs, updates only the current ID, and sorts recent saves first', () => {
    const { library } = setup();
    const first = library.save(exampleProject);
    const second = library.save(exampleSongProject);
    expect(library.list().map((entry) => entry.id)).toEqual([
      second.id,
      first.id,
    ]);
    const updated = library.save(
      { ...exampleProject, name: 'Renamed' },
      first.id,
    );
    expect(updated.id).toBe(first.id);
    expect(library.list().map((entry) => entry.project.name)).toEqual([
      'Renamed',
      exampleSongProject.name,
    ]);
    expect(library.load(second.id).project).toEqual(exampleSongProject);
  });
  it('supports copies and duplicate names with detached snapshots', () => {
    const { library } = setup();
    const source = {
      ...exampleProject,
      sections: exampleProject.sections.map((section) => ({
        ...section,
        tracks: section.tracks.map((track) => ({ ...track })),
      })),
    };
    const first = library.save(source);
    const copy = library.save(source);
    source.sections[0].tracks[0] = {
      ...source.sections[0].tracks[0],
      name: 'Edited caller',
    };
    expect(copy.id).not.toBe(first.id);
    expect(library.list()).toHaveLength(2);
    expect(library.load(first.id).project).toEqual(exampleProject);
  });
  it('migrates the old slot once and retains its exact backup after deletion', () => {
    const { data, library } = setup();
    const part = legacySections(exampleProject)[0];
    const legacy = JSON.stringify({ ...part, version: 3, bpm: 100 });
    data.set(legacyProjectKey, legacy);
    const [migrated] = library.list();
    expect(migrated.project).toEqual(exampleProject);
    expect(data.get(legacyProjectKey)).toBe(legacy);
    expect(library.list()).toHaveLength(1);
    library.remove(migrated.id);
    expect(library.list()).toEqual([]);
    expect(data.get(legacyProjectKey)).toBe(legacy);
  });
  it('reads fresh to retain changes from other instances and refuses to recreate deleted IDs', () => {
    const { storage, library } = setup();
    const first = library.save(exampleProject);
    const other = new BrowserProjectLibrary(storage, () => 'other-id');
    const second = other.save(exampleSongProject);
    library.save({ ...exampleProject, name: 'Fresh update' }, first.id);
    expect(library.load(second.id).project).toEqual(exampleSongProject);
    other.remove(first.id);
    expect(() => library.save(exampleProject, first.id)).toThrow('removed');
    expect(() => library.load(first.id)).toThrow();
    expect(() => library.remove(first.id)).toThrow();
    expect(library.list()).toHaveLength(1);
  });
  it('preserves stored data when migration, validation, or a storage write fails', () => {
    const { data, storage, library } = setup();
    data.set(legacyProjectKey, '{broken');
    expect(() => library.list()).toThrow();
    expect(data.has(projectLibraryKey)).toBe(false);
    data.set(legacyProjectKey, serializeProject(exampleProject));
    const first = library.list()[0];
    const before = data.get(projectLibraryKey);
    expect(() =>
      library.save({ ...exampleProject, sections: [] }, first.id),
    ).toThrow();
    expect(data.get(projectLibraryKey)).toBe(before);
    const failing = new BrowserProjectLibrary({
      getItem: storage.getItem,
      setItem: () => {
        throw new Error('Quota exceeded');
      },
    });
    expect(() => failing.save(exampleProject, first.id)).toThrow('Quota');
    expect(data.get(projectLibraryKey)).toBe(before);
    expect(() => failing.remove(first.id)).toThrow('Quota');
    expect(data.get(projectLibraryKey)).toBe(before);
    data.set(projectLibraryKey, '{corrupt');
    expect(() => library.save(exampleProject)).toThrow();
    expect(data.get(projectLibraryKey)).toBe('{corrupt');
  });
  it('bounds the library and validates metadata before writes', () => {
    const entry = {
      id: 'a',
      updatedAt: '2026-10-09T12:00:00Z',
      project: exampleProject,
    };
    for (const value of [
      null,
      [],
      { version: 2, projects: [] },
      { version: 1, projects: [null] },
      { version: 1, projects: [entry, entry] },
      { version: 1, projects: [{ ...entry, id: '' }] },
      { version: 1, projects: [{ ...entry, updatedAt: 'bad' }] },
      { version: 1, projects: [{ ...entry, project: null }] },
    ])
      expect(() => parseProjectLibrary(value)).toThrow();
    const { data, library } = setup();
    data.set(
      projectLibraryKey,
      JSON.stringify({
        version: 1,
        projects: Array.from({ length: 50 }, (_, index) => ({
          ...entry,
          id: String(index),
        })),
      }),
    );
    expect(() => library.save(exampleProject)).toThrow('size');
    expect(
      library.save({ ...exampleProject, name: 'Update at capacity' }, '0')
        .project.name,
    ).toBe('Update at capacity');
    const collision = new BrowserProjectLibrary(
      {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => {
          data.set(key, value);
        },
      },
      () => '0',
    );
    expect(() => collision.save(exampleProject)).toThrow('already exists');
  });
});
