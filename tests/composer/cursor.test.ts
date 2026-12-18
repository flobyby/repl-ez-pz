import { sectionEntry } from '../../src/composer/lib/lanes.js';
import { expect, it } from 'vitest';
import {
  examplePlaybackCursor,
  exampleProject,
} from '../../src/composer/example.js';
import { createPlaybackCursor } from '../../src/composer/lib/cursor.js';

it('follows weighted slots across ties, rests, chord changes and loop boundaries', () => {
  expect(examplePlaybackCursor(-1, 2)).toBeUndefined();
  expect(
    [0, 2, 4, 6, 8, 16].map((beat) => examplePlaybackCursor(beat, 2)?.melody),
  ).toEqual([0, 1, 1, 2, 3, 0]);
  expect(examplePlaybackCursor(4, 0)).toEqual({
    section: 0,
    chord: 1,
    melody: -1,
  });
});

it('counts padded bars and resets at repeats and section boundaries', () => {
  const part = exampleProject.sections[0];
  const cursor = createPlaybackCursor({
    ...exampleProject,
    playlist: [sectionEntry(0, 2), sectionEntry(1, 1)],
    sections: [{ ...part, degrees: ['I'], beatsPerChord: 2, repeat: 2 }, part],
  });
  expect(cursor(2, 0)?.chord).toBe(1);
  expect(cursor(4, 0)?.chord).toBe(0);
  expect(cursor(8, 0)?.section).toBe(1);
  expect(cursor(24, 0)?.section).toBe(0);
});
