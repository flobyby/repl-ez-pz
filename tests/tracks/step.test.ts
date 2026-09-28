import { expect, it } from 'vitest';
import { timedStep } from '../../src/tracks/lib/step.js';
import {
  createTrack,
  trackDurationInBeats,
  trackStepDurationsInBeats,
} from '../../src/tracks/lib/track.js';
import {
  bars,
  beats,
  createTiming,
  timeSignature,
} from '../../src/timing/lib/timing.js';
import { createSection } from '../../src/sections/lib/section.js';
import { createArrangement } from '../../src/arrangements/lib/arrangement.js';
import { strum } from '../../src/strumming/lib/strum.js';
import { exampleVariableTrack } from '../../src/tracks/example.js';

const group = { pitches: [{ note: 'C' as const, octave: 4 }] };
it('resolves overrides before track defaults and counts rests in the loop', () => {
  expect(
    trackStepDurationsInBeats(exampleVariableTrack, createTiming()),
  ).toEqual([0.5, 0.5, 1, 2]);
  expect(trackDurationInBeats(exampleVariableTrack, createTiming())).toBe(4);
  expect(
    trackDurationInBeats(
      createTrack({ name: 'Empty', steps: [] }),
      createTiming(),
    ),
  ).toBe(0);
});
it('resolves bar durations against inherited or overridden meters', () => {
  const track = createTrack({
    name: 'Mixed',
    steps: [timedStep(group, beats(1)), timedStep(group, bars(2)), group],
  });
  const timing = createTiming(90, timeSignature(6, 8));
  expect(trackStepDurationsInBeats(track, timing)).toEqual([1, 6, 3]);
  expect(
    trackStepDurationsInBeats(
      { ...track, timeSignature: timeSignature(7) },
      timing,
    ),
  ).toEqual([1, 14, 7]);
});
it('snapshots duration and pitch data through sections and arrangements', () => {
  const duration = { unit: 'beats' as const, value: 2 };
  const step = timedStep(group, duration);
  const track = createTrack({ name: 'Part', steps: [step] });
  const arrangement = createArrangement([
    { section: createSection({ name: 'Verse', bars: 1, tracks: [track] }) },
  ]);
  duration.value = 4;
  group.pitches[0].octave = 5;
  expect(arrangement.entries[0].section.tracks[0].steps[0]).toEqual({
    pitches: [{ note: 'C', octave: 4 }],
    duration: beats(2),
  });
  expect(track.steps[0].duration).not.toBe(step.duration);
  group.pitches[0].octave = 4;
});
it('rejects invalid individual durations and overflowing loop lengths', () => {
  for (const value of [0, -1, NaN, Infinity])
    expect(() => timedStep(group, { unit: 'beats', value })).toThrow(
      RangeError,
    );
  expect(() =>
    createTrack({
      name: 'Bad',
      steps: [{ ...group, duration: { unit: 'beats', value: 0 } }],
    }),
  ).toThrow(RangeError);
  const track = createTrack({
    name: 'Huge',
    steps: [
      timedStep(group, beats(Number.MAX_VALUE)),
      timedStep(group, beats(Number.MAX_VALUE)),
    ],
  });
  expect(() => trackDurationInBeats(track, createTiming())).toThrow(RangeError);
});
it('validates strum fit against each override, including shorter steps', () => {
  const chord = {
    pitches: [...group.pitches, { note: 'E' as const, octave: 4 }],
  };
  const track = createTrack({
    name: 'Strum',
    steps: [timedStep(chord, beats(0.25))],
    stepDuration: beats(4),
    strum: strum(beats(0.25)),
  });
  expect(() => trackStepDurationsInBeats(track, createTiming())).toThrow(
    'Strum must fit',
  );
});
