import { expect, it } from 'vitest';
import {
  exampleLayeredProject as project,
  exampleDrumPlaylist,
} from '../../src/composer/example.js';
import {
  instrumentPreview,
  projectArrangement,
  parseProject,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';
import { lane } from '../../src/composer/lib/lanes.js';
it('layers individual parts and drums and preserves independent row settings', () => {
  const copy = readProject(serializeProject(project));
  const part = projectArrangement(copy).entries[0];
  expect(part.section.tracks).toHaveLength(2);
  expect(part.section.drums).toHaveLength(1);
  expect(part.repeat).toBe(2);
  const solo = projectArrangement({
    ...project,
    lanes: [
      lane('instrument'),
      lane('instrument'),
      { ...lane('drums'), solo: true },
    ],
  }).entries[0].section;
  expect(solo.tracks).toHaveLength(0);
  expect(solo.drums).toHaveLength(1);
  expect(solo.bars).toBe(part.section.bars);
});
it('auditions just one instrument at song tempo', () => {
  const preview = instrumentPreview(project, 0, 1);
  expect(preview.entries[0].section.tracks.map((t) => t.name)).toEqual([
    project.sections[0].tracks[1].name,
  ]);
  expect(preview.entries[0].section.drums).toHaveLength(0);
  expect(preview.timing.bpm).toBe(project.bpm);
});
it('migrates v10 placements and rejects invalid cell types or missing tracks', () => {
  const migrated = parseProject({
    ...exampleDrumPlaylist,
    version: 10,
    playlist: [{ section: 0, repeat: 1, drumPattern: 0 }],
  });
  expect(migrated.playlist[0].clips).toEqual([
    { kind: 'section', section: 0 },
    { kind: 'drums', pattern: 0 },
  ]);
  for (const clips of [
    [],
    [{ kind: 'section', section: 0 }, null, null],
    [{ kind: 'instrument', section: 0, track: 88 }, null, null],
  ])
    expect(() =>
      parseProject({ ...project, playlist: [{ repeat: 1, clips }] }),
    ).toThrow();
});
