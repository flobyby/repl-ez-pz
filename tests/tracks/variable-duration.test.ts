import { expect, it, vi } from 'vitest';
const audio = vi.hoisted(() => ({ initStrudel: vi.fn() }));
vi.mock('@strudel/web', async () => {
  const core = await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  );
  for (const method of ['sound', 'gain', 'cps', 'attack', 'release', 'lpf'])
    core.Pattern.prototype[method] = function () {
      return this;
    };
  return {
    ...core,
    initStrudel: audio.initStrudel,
    note: (value: string) => (value === '~' ? core.silence : core.pure(value)),
  };
});
import { toStrudelTrack } from '../../src/tracks/strudel.js';
import { toStrudelSection } from '../../src/sections/strudel.js';
import { playTimedEnsemble } from '../../src/timing/strudel.js';
import { createTrack } from '../../src/tracks/lib/track.js';
import { timedStep } from '../../src/tracks/lib/step.js';
import { createSection } from '../../src/sections/lib/section.js';
import { strum } from '../../src/strumming/lib/strum.js';
import { beats, createTiming } from '../../src/timing/lib/timing.js';
import { exampleVariableTrack } from '../../src/tracks/example.js';

interface QueryPattern {
  queryArc(
    start: number,
    end: number,
  ): {
    whole: { begin: { valueOf(): number }; end: { valueOf(): number } };
    value: string;
  }[];
}
function events(pattern: unknown, end: number) {
  return (pattern as QueryPattern)
    .queryArc(0, end)
    .sort((a, b) => Number(a.whole.begin) - Number(b.whole.begin))
    .map((e) => [Number(e.whole.begin), Number(e.whole.end), e.value]);
}
const group = {
  pitches: [
    { note: 'C' as const, octave: 4 },
    { note: 'E' as const, octave: 4 },
  ],
};

it('renders exact onsets and gates for mixed notes and rests across repeated phrases', () => {
  expect(
    events(toStrudelTrack(exampleVariableTrack, 'triangle', createTiming()), 8),
  ).toEqual([
    [0, 0.5, '[c4]'],
    [0.5, 1, '[e4]'],
    [2, 4, '[g4]'],
    [4, 4.5, '[c4]'],
    [4.5, 5, '[e4]'],
    [6, 8, '[g4]'],
  ]);
});
it('combines variable durations with strums and resets them at section boundaries', () => {
  const track = createTrack({
    name: 'Varied strum',
    steps: [timedStep(group, beats(1)), timedStep(group, beats(2))],
    strum: strum(beats(0.25)),
  });
  expect(events(toStrudelTrack(track, 'triangle', createTiming()), 3)).toEqual([
    [0, 1, 'c4'],
    [0.25, 1, 'e4'],
    [1, 3, 'c4'],
    [1.25, 3, 'e4'],
  ]);
  const section = createSection({ name: 'Reset', bars: 1, tracks: [track] });
  expect(
    events(toStrudelSection(section, createTiming()), 8).map(
      (event) => event[0],
    ),
  ).toEqual([0, 0.25, 1, 1.25, 3, 3.25, 4, 4.25, 5, 5.25, 7, 7.25]);
});
it('requires timing for duration overrides and supports silent or muted tracks', () => {
  expect(() => toStrudelTrack(exampleVariableTrack)).toThrow(
    'Step durations require shared timing',
  );
  expect(
    events(
      toStrudelTrack(
        { ...exampleVariableTrack, muted: true },
        'triangle',
        createTiming(),
      ),
      8,
    ),
  ).toEqual([]);
  expect(
    events(
      toStrudelTrack(
        createTrack({
          name: 'Rest',
          steps: [timedStep({ pitches: [] }, beats(2))],
        }),
        'triangle',
        createTiming(),
      ),
      8,
    ),
  ).toEqual([]);
});
it('rejects invalid strum/duration combinations before audio initialization', async () => {
  const track = createTrack({
    name: 'Invalid',
    steps: [timedStep(group, beats(0.25))],
    strum: strum(beats(0.25)),
  });
  await expect(
    playTimedEnsemble({ pitched: [{ track }], drums: [] }, createTiming()),
  ).rejects.toThrow(RangeError);
  expect(audio.initStrudel).not.toHaveBeenCalled();
});
