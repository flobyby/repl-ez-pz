import {
  chordTileUnits,
  moveChordSlot,
  phraseTiming,
} from '../../src/composer/lib/chord-timing.js';
import { expect, it } from 'vitest';
import {
  exampleChordLengths as song,
  exampleMelodyProject,
} from '../../src/composer/example.js';
import { createPlaybackCursor } from '../../src/composer/lib/cursor.js';
import {
  parseProject,
  projectArrangement,
  serializeProject,
  readProject,
} from '../../src/composer/lib/project.js';
import { replCode } from '../../src/composer/repl.js';

const section = song.sections[0];
function timed(chordTiming: unknown) {
  return parseProject({ ...song, sections: [{ ...section, chordTiming }] });
}
it('scales rhythm subdivisions and independent melody to the new phrase', () => {
  const copy = readProject(serializeProject(song));
  expect(copy).toEqual(song);
  const part = projectArrangement(copy).entries[0].section;
  expect(part.bars).toBe(1);
  const durations = part.tracks.map((t) =>
    t.steps.map((s) => s.duration?.value),
  );
  expect(durations[0]).toEqual([2, 1, 0.5, 0.5]);
  expect(durations[1]).toEqual([
    0.5,
    0.5,
    0.5,
    0.5,
    0.25,
    0.25,
    0.25,
    0.25,
    ...Array(8).fill(0.125),
  ]);
  expect(durations[2]).toEqual([1, 1, 1, 1]);
  expect(replCode(copy)).toContain('[1, pure(stack(');
});
it('pads the final bar and highlights the right chord, rest and loop', () => {
  const project = timed({ enabled: true, beats: [2, 1, 0.5, 0.25] });
  const part = projectArrangement(project).entries[0].section;
  expect(part.tracks[0].steps.at(-1)?.duration?.value).toBe(0.25);
  const cursor = createPlaybackCursor(project);
  expect(
    [0, 1.99, 2, 3, 3.5, 3.75, 4].map((beat) => cursor(beat, 0)?.chord),
  ).toEqual([0, 0, 1, 2, 3, 4, 0]);
  expect(cursor(3.75, 2)?.melody).toBe(-1);
});
it('restores shared timing and remembers the individual values', () => {
  const project = timed({ ...section.chordTiming, enabled: false });
  expect(projectArrangement(project)).toEqual(
    projectArrangement(exampleMelodyProject),
  );
  expect(
    readProject(serializeProject(project)).sections[0].chordTiming?.beats,
  ).toEqual([2, 1, 0.5, 0.5]);
});
it('rejects invalid or mismatched durations even when inactive', () => {
  for (const beats of [
    [],
    [1, 1],
    [1, 1, 1, 0],
    [1, 1, 1, 17],
    [1, 1, 1, '4'],
    [1, 1, 1, NaN],
  ])
    expect(() => timed({ enabled: false, beats })).toThrow();
  expect(() => timed({ enabled: 'true', beats: [1, 1, 1, 1] })).toThrow();
});

it('sizes chord tiles by duration and keeps padding rests readable', () => {
  expect(chordTileUnits(phraseTiming(section))).toEqual([4, 2, 1, 1]);
  expect(
    chordTileUnits(phraseTiming(exampleMelodyProject.sections[0])),
  ).toEqual([1, 1, 1, 1]);
  const padded = timed({ enabled: true, beats: [1.5, 1, 0.5, 0.75] });
  expect(chordTileUnits(phraseTiming(padded.sections[0]))).toEqual([
    3, 2, 1, 1.5, 1,
  ]);
});

it('rests chord and bass parts while melody and drums continue', () => {
  const project = parseProject({
    ...song,
    sections: [{ ...section, degrees: ['I', null, 'vi', 'IV'] }],
  });
  const saved = readProject(serializeProject(project));
  const part = projectArrangement(saved).entries[0].section;
  const [keys, bass, melody] = part.tracks;
  expect(keys.steps.map((step) => step.duration?.value)).toEqual([
    2, 1, 0.5, 0.5,
  ]);
  expect(keys.steps[1].pitches).toEqual([]);
  expect(keys.steps[2].pitches.length).toBeGreaterThan(0);
  expect(bass.steps.slice(4, 8).every((step) => !step.pitches.length)).toBe(
    true,
  );
  expect(bass.steps[9].pitches[0].note).toBe('A');
  expect(melody.steps[2].pitches.length).toBe(1);
  expect(part.drums).toHaveLength(1);
  expect(createPlaybackCursor(saved)(2.5, 0)?.chord).toBe(1);
  expect(replCode(saved)).toContain('[1, note("~")]');
});
it('supports leading, trailing and consecutive rests in shared timing', () => {
  for (const degrees of [
    [null, 'I', null, null],
    [null, null, null, null],
  ]) {
    const project = parseProject({
      ...exampleMelodyProject,
      sections: [{ ...exampleMelodyProject.sections[0], degrees }],
    });
    const steps =
      projectArrangement(project).entries[0].section.tracks[0].steps;
    expect(steps.map((s) => s.pitches.length === 0)).toEqual(
      degrees.map((d) => d === null),
    );
  }
});

it('moves a rest together with its duration in both timing modes', () => {
  const moved = moveChordSlot(['I', 'V', null], [2, 1, 0.5], 2, 0);
  expect(moved).toEqual({ degrees: [null, 'I', 'V'], lengths: [0.5, 2, 1] });
  expect(moveChordSlot(moved.degrees, moved.lengths, 0, 2)).toEqual({
    degrees: ['I', 'V', null],
    lengths: [2, 1, 0.5],
  });
  expect(moveChordSlot(['I', null], undefined, 1, 0).degrees).toEqual([
    null,
    'I',
  ]);
});
