import { legacySections } from './legacy-fixtures.js';
import { exampleDrumPlaylist } from '../../src/composer/example.js';
import { expect, it } from 'vitest';
import { exampleReusableSong as song } from '../../src/composer/example.js';
import { createPlaybackCursor } from '../../src/composer/lib/cursor.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';

it('shares edits across placements with independent repeats and omits unused sections', () => {
  const project = parseProject({
    ...song,
    sections: [
      { ...song.sections[0], name: 'Changed' },
      song.sections[1],
      song.sections[1],
    ],
  });
  expect(
    projectArrangement(project).entries.map((e) => [e.section.name, e.repeat]),
  ).toEqual([
    ['Changed', 2],
    ['Chorus', 1],
    ['Changed', 1],
  ]);
  expect(projectCode(project)).toContain('...section0.tracks');
  expect(createPlaybackCursor(project)(40, 0)?.section).toBe(2);
  expect(readProject(serializeProject(project))).toEqual(project);
});
it('migrates the original order and accepts an empty playlist', () => {
  expect(
    projectArrangement(
      parseProject({ ...song, sections: legacySections(song), version: 8 }),
    ).entries,
  ).toEqual(projectArrangement(song).entries.slice(0, 2));
  const empty = parseProject({ ...song, playlist: [] });
  expect(readProject(serializeProject(empty)).playlist).toEqual([]);
  expect(createPlaybackCursor(empty)(0, 0)).toBeUndefined();
});
it('rejects broken references and invalid repeat counts', () => {
  for (const entry of [
    { section: 2, repeat: 1 },
    { section: 0.5, repeat: 1 },
    { section: 0, repeat: 0 },
    { section: 0, repeat: 1.5 },
    { section: 0, repeat: 17 },
  ])
    expect(() => parseProject({ ...song, playlist: [entry] })).toThrow();
});

it('assigns drums per placement and preserves references through JSON', () => {
  const project = readProject(serializeProject(exampleDrumPlaylist));
  const arrangement = projectArrangement(project);
  expect(arrangement.entries[0].section.drums).toHaveLength(0);
  expect(arrangement.entries[2].section.drums).toHaveLength(1);
  expect(projectCode(project)).toContain('drums: [createDrumTrack');
  expect(() =>
    parseProject({
      ...project,
      playlist: [{ section: 0, repeat: 1, drumPattern: 1 }],
    }),
  ).toThrow('reference');
  const legacy = parseProject({
    ...song,
    version: 9,
    sections: legacySections(song),
    playlist: [
      { section: 0, repeat: 2 },
      { section: 1, repeat: 1 },
      { section: 0, repeat: 1 },
    ],
  });
  expect(legacy.drumPatterns).toHaveLength(2);
  expect(projectArrangement(legacy)).toEqual(projectArrangement(song));
});
