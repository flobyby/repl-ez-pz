import { expect, it, vi } from 'vitest';
vi.mock('@strudel/web', async () => {
  const core = await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  );
  for (const method of ['sound', 'gain', 'cps'])
    core.Pattern.prototype[method] = function () {
      return this;
    };
  return {
    ...core,
    note: (value: string) => (value === '~' ? core.silence : core.pure(value)),
  };
});
import { toStrudelTrack } from '../../src/tracks/strudel.js';
import { toStrudelSection } from '../../src/sections/strudel.js';
import { createTrack } from '../../src/tracks/lib/track.js';
import { createSection } from '../../src/sections/lib/section.js';
import { strum } from '../../src/strumming/lib/strum.js';
import { beats, createTiming } from '../../src/timing/lib/timing.js';

interface QueryPattern {
  queryArc(
    start: number,
    end: number,
  ): {
    whole: { begin: { valueOf(): number }; end: { valueOf(): number } };
    value: string;
  }[];
}
const group = {
  pitches: [
    { note: 'C' as const, octave: 4 },
    { note: 'E' as const, octave: 4 },
    { note: 'G' as const, octave: 4 },
  ],
};
const track = createTrack({
  name: 'Strum',
  steps: [group, { pitches: [] }],
  stepDuration: beats(1),
  strum: strum(beats(0.25)),
});

it('renders staggered attacks, bounded note gates, rests, and repeats in the real engine', () => {
  const pattern = toStrudelTrack(
    track,
    'triangle',
    createTiming(),
  ) as unknown as QueryPattern;
  const events = pattern
    .queryArc(0, 4)
    .sort((a, b) => Number(a.whole.begin) - Number(b.whole.begin));
  expect(
    events.map((event) => [
      Number(event.whole.begin),
      Number(event.whole.end),
      event.value,
    ]),
  ).toEqual([
    [0, 1, 'c4'],
    [0.25, 1, 'e4'],
    [0.5, 1, 'g4'],
    [2, 3, 'c4'],
    [2.25, 3, 'e4'],
    [2.5, 3, 'g4'],
  ]);
});
it('resets strum phase at section boundaries and mutes all voices', () => {
  const part = createTrack({
    ...track,
    steps: [group],
    stepDuration: beats(3),
  });
  const section = createSection({ name: 'Short', bars: 1, tracks: [part] });
  const pattern = toStrudelSection(
    section,
    createTiming(),
  ) as unknown as QueryPattern;
  expect(
    pattern
      .queryArc(0, 8)
      .map((event) => Number(event.whole.begin))
      .sort((a, b) => a - b),
  ).toEqual([0, 0.25, 0.5, 3, 3.25, 3.5, 4, 4.25, 4.5, 7, 7.25, 7.5]);
  expect(
    (
      toStrudelTrack(
        { ...track, muted: true },
        'triangle',
        createTiming(),
      ) as unknown as QueryPattern
    ).queryArc(0, 4),
  ).toEqual([]);
});
it('requires explicit shared timing for strumming', () => {
  expect(() => toStrudelTrack(track)).toThrow(
    'Strumming requires shared timing',
  );
});
