import { expect, it } from 'vitest';
import {
  createArrangement,
  arrangementDurationInBeats,
} from '../../src/arrangements/lib/arrangement.js';
import { createSection } from '../../src/sections/lib/section.js';
import { createTiming, timeSignature } from '../../src/timing/lib/timing.js';
import { exampleVerse } from '../../src/sections/example.js';
import { exampleArrangement } from '../../src/arrangements/example.js';

const section = createSection({ name: 'Verse', bars: 2 });

it('preserves order, defaults repeats, and counts parent song beats', () => {
  const arrangement = createArrangement(
    [
      { section, repeat: 3 },
      { section: createSection({ name: 'Break', bars: 1 }) },
    ],
    createTiming(90, timeSignature(6, 8)),
  );
  expect(arrangement.entries.map((entry) => entry.section.name)).toEqual([
    'Verse',
    'Break',
  ]);
  expect(arrangement.entries[1].repeat).toBe(1);
  expect(arrangementDurationInBeats(arrangement)).toBe(21);
  expect(arrangementDurationInBeats(exampleArrangement)).toBe(60);
});

it('snapshots reusable sections and timing', () => {
  const timing = createTiming();
  const entries = [{ section: exampleVerse }];
  const arrangement = createArrangement(entries, timing);
  entries.pop();
  expect(arrangement.entries).toHaveLength(1);
  expect(arrangement.entries[0].section.tracks[0].steps).not.toBe(
    exampleVerse.tracks[0].steps,
  );
  expect(arrangement.timing).not.toBe(timing);
});

it('rejects empty arrangements and invalid repeats', () => {
  expect(() => createArrangement([])).toThrow(RangeError);
  for (const repeat of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    expect(() => createArrangement([{ section, repeat }])).toThrow(RangeError);
  }
});

it('validates every section against the common timing', () => {
  expect(() =>
    createArrangement(
      [{ section }, { section: exampleVerse }],
      createTiming(100, timeSignature(3)),
    ),
  ).toThrow(RangeError);
  expect(() =>
    createArrangement([{ section }], { ...createTiming(), bpm: 0 }),
  ).toThrow(RangeError);
});
