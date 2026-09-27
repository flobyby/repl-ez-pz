import { expect, it } from 'vitest';
import { strum, strumPitches } from '../../src/strumming/lib/strum.js';
import {
  beats,
  bars,
  createTiming,
  timeSignature,
} from '../../src/timing/lib/timing.js';
import { createTrack } from '../../src/tracks/lib/track.js';
import {
  createSection,
  sectionDurationInBeats,
} from '../../src/sections/lib/section.js';

const group = {
  pitches: [
    { note: 'G' as const, octave: 4 },
    { note: 'C' as const, octave: 4 },
    { note: 'E' as const, octave: 4 },
  ],
};
it('orders by pitch and schedules ascending or descending attacks without mutating voices', () => {
  expect(
    strumPitches(group, strum(beats(0.25)), 1, timeSignature(4)).map(
      ({ pitch, offset }) => [pitch.note, offset],
    ),
  ).toEqual([
    ['C', 0],
    ['E', 0.25],
    ['G', 0.5],
  ]);
  expect(
    strumPitches(
      group,
      strum(beats(0.25), 'descending'),
      1,
      timeSignature(4),
    ).map(({ pitch }) => pitch.note),
  ).toEqual(['G', 'E', 'C']);
  expect(group.pitches[0].note).toBe('G');
});
it('uses the applicable meter for bar spacing and supports rests and single notes', () => {
  expect(
    strumPitches(group, strum(bars(1 / 8)), 4, timeSignature(6, 8)).map(
      (v) => v.offset,
    ),
  ).toEqual([0, 0.375, 0.75]);
  expect(strumPitches({ pitches: [] }, strum(), 1, timeSignature(4))).toEqual(
    [],
  );
  expect(
    strumPitches(
      { pitches: [group.pitches[0]] },
      strum(beats(4)),
      1,
      timeSignature(4),
    )[0].offset,
  ).toBe(0);
});
it('rejects invalid gaps and strums extending to or beyond the next step', () => {
  for (const value of [0, -1, NaN, Infinity])
    expect(() => strum({ unit: 'beats', value })).toThrow(RangeError);
  expect(() =>
    strumPitches(group, strum(beats(0.5)), 1, timeSignature(4)),
  ).toThrow(RangeError);
  const section = createSection({
    name: 'Invalid',
    bars: 1,
    tracks: [
      createTrack({
        name: 'Notes',
        steps: [group],
        stepDuration: beats(1),
        strum: strum(beats(0.5)),
      }),
    ],
  });
  expect(() => sectionDurationInBeats(section, createTiming())).toThrow(
    RangeError,
  );
});
it('preserves strumming when snapshotting tracks', () => {
  const spacing = { unit: 'beats' as const, value: 0.125 };
  const track = createTrack({
    name: 'Guitar',
    steps: [group],
    strum: strum(spacing),
  });
  spacing.value = 1;
  expect(track.strum?.spacing.value).toBe(0.125);
  expect(createTrack(track).strum).toEqual(track.strum);
});
