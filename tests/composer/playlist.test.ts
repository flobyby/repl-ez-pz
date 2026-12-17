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
  expect(projectCode(project)).toContain('section: section0, repeat: 1');
  expect(createPlaybackCursor(project)(40, 0)?.section).toBe(2);
  expect(readProject(serializeProject(project))).toEqual(project);
});
it('migrates the original order and accepts an empty playlist', () => {
  expect(parseProject({ ...song, version: 8 }).playlist).toEqual(
    song.playlist.slice(0, 2),
  );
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
