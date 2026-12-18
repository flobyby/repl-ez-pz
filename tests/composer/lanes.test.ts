import { legacySections } from './legacy-fixtures.js';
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
    sections: legacySections(exampleDrumPlaylist),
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

it('converts linked v11 beats once and keeps silent slots and explicit patterns', () => {
  const legacy = {
    ...exampleDrumPlaylist,
    version: 11,
    sections: legacySections(exampleDrumPlaylist),
    playlist: [
      { kind: 'drums', section: 0 },
      { kind: 'drums', section: 0 },
      null,
      { kind: 'drums', pattern: 0 },
    ].map((beat) => ({
      repeat: 1,
      clips: [{ kind: 'section', section: 0 }, beat],
    })),
  };
  const song = parseProject(legacy);
  expect(song.sections[0]).not.toHaveProperty('drums');
  expect(song.playlist.map((e) => e.clips[1])).toEqual([
    { kind: 'drums', pattern: 1 },
    { kind: 'drums', pattern: 1 },
    null,
    { kind: 'drums', pattern: 0 },
  ]);
  expect(readProject(serializeProject(song))).toEqual(song);
  expect(() => parseProject({ ...song, playlist: legacy.playlist })).toThrow(
    'pattern reference',
  );
  expect(() => parseProject({ ...song, sections: legacy.sections })).toThrow(
    'drum patterns',
  );
});

it('keeps arrangement names independent of clip names and audio', () => {
  const named = parseProject({
    ...project,
    lanes: project.lanes.map((row, i) => ({
      ...row,
      name: ['  Keys  ', 'Bass', 'Kit'][i],
    })),
  });
  const saved = readProject(serializeProject(named));
  expect(saved.lanes.map((row) => row.name)).toEqual(['Keys', 'Bass', 'Kit']);
  expect(projectArrangement(saved)).toEqual(projectArrangement(project));
  const cleared = parseProject({
    ...named,
    lanes: named.lanes.map((row) => ({ ...row, name: '  ' })),
  });
  expect(cleared.lanes).toEqual(project.lanes);
  for (const name of [42, 'a'.repeat(81)])
    expect(() =>
      parseProject({
        ...project,
        lanes: project.lanes.map((row) => ({ ...row, name })),
      }),
    ).toThrow('Track name');
});
