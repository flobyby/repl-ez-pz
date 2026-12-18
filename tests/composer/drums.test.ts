import { describe, expect, it } from 'vitest';
import { exampleProject, exampleDrumProject } from './legacy-fixtures.js';
import {
  parseProject,
  projectArrangement,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';
import {
  drumPreview,
  parseComposerDrums,
} from '../../src/composer/lib/drums.js';
import { drumTrackDurationInBeats } from '../../src/tracks/lib/drum-track.js';

describe('composer drums and project migration', () => {
  it('migrates version-1 files to disabled drums without changing the chord arrangement', () => {
    const track = exampleProject.tracks[0];
    const migrated = readProject(
      JSON.stringify({
        ...exampleProject,
        version: 1,
        tracks: undefined,
        drums: undefined,
        instrument: track.instrument,
        spacing: track.spacing,
        octave: track.octave,
        voicing: track.voicing,
      }),
    );
    expect(migrated.version).toBe(11);
    expect(migrated.sections[0].drums.enabled).toBe(false);
    expect(projectArrangement(migrated)).toEqual(
      projectArrangement(parseProject(exampleProject)),
    );
    expect(readProject(serializeProject(migrated))).toEqual(migrated);
  });
  it('plays a repeating one-bar drum track alongside a longer chord section', () => {
    const project = parseProject(exampleDrumProject);
    const arrangement = projectArrangement(project);
    const section = arrangement.entries[0].section;
    expect(section.bars).toBe(4);
    expect(section.tracks).toHaveLength(1);
    expect(section.drums).toHaveLength(1);
    expect(drumTrackDurationInBeats(section.drums[0], arrangement.timing)).toBe(
      4,
    );
    expect(section.drums[0].hits).toEqual(project.sections[0].drums.hits);
    expect(readProject(serializeProject(project))).toEqual(project);
    expect(
      projectArrangement(parseProject(exampleProject)).entries[0].section.drums,
    ).toEqual([]);
  });
  it('snapshots and sorts hits, retaining them while the track is disabled', () => {
    const hits = { kick: [31, 0], snare: [], hiHat: [], rimshot: [] };
    const project = parseProject({
      ...exampleProject,
      drums: { ...exampleProject.drums, hits },
    });
    hits.kick[0] = 2;
    expect(project.sections[0].drums.hits.kick).toEqual([0, 31]);
    expect(
      readProject(serializeProject(project)).sections[0].drums.hits.kick,
    ).toEqual([0, 31]);
    expect(projectArrangement(project).entries[0].section.drums).toEqual([]);
  });
  it('rejects malformed drum imports, including muted invalid patterns', () => {
    for (const drums of [
      undefined,
      null,
      [],
      { ...exampleProject.drums, enabled: 'yes' },
      { ...exampleProject.drums, kit: 'missing' },
      { ...exampleProject.drums, gain: NaN },
      { ...exampleProject.drums, gain: -1 },
      { ...exampleProject.drums, gain: 1.1 },
      { ...exampleProject.drums, hits: null },
      { ...exampleProject.drums, hits: { kick: [], snare: [], hiHat: [] } },
      ...[[0, 0], [-1], [32], [0.5], ['1'], [Infinity]].map((kick) => ({
        ...exampleProject.drums,
        hits: { ...exampleProject.drums.hits, kick },
      })),
    ]) {
      expect(() => parseComposerDrums(drums)).toThrow();
      expect(() => parseProject({ ...exampleProject, drums })).toThrow();
    }
  });
});

it('previews one bar of the current grid at song tempo even when section drums are off', () => {
  const drums = exampleProject.drums;
  const preview = drumPreview({ ...drums, enabled: false }, 105);
  expect(preview.timing.bpm).toBe(105);
  expect(preview.entries).toHaveLength(1);
  const { section } = preview.entries[0];
  expect(section.bars).toBe(1);
  expect(section.tracks).toHaveLength(0);
  expect(section.drums[0].hits).toEqual(drums.hits);
});
