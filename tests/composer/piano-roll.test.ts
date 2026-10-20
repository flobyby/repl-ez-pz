import { describe, expect, it } from 'vitest';
import {
  pitchRow,
  rollPitch,
  rollLayout,
  resizedWeight,
} from '../../src/composer/lib/piano-roll.js';

describe('piano roll', () => {
  it('maps all supported pitches to descending lanes and clamps pointer positions', () => {
    for (let row = 0; row < 60; row++)
      expect(pitchRow(rollPitch(row))).toBe(row);
    expect(rollPitch(-4)).toEqual({ note: 'B', octave: 6 });
    expect(rollPitch(70)).toEqual({ note: 'C', octave: 2 });
  });
  it('lays out unequal notes and rests over the full phrase', () => {
    expect(rollLayout([1, 2, 1, 4])).toEqual([
      { start: 0, width: 0.125 },
      { start: 0.125, width: 0.25 },
      { start: 0.375, width: 0.125 },
      { start: 0.5, width: 0.5 },
    ]);
    for (const weights of [[], [NaN], [0], [17], [Infinity]])
      expect(rollLayout(weights)).toEqual([]);
  });
  it('solves proportional resize positions without mutating other weights', () => {
    const weights = [1, 1, 2];
    const resized = resizedWeight(weights, 1, 0.6);
    expect(resized).toBe(2);
    expect(rollLayout([1, resized, 2])[1]).toEqual({ start: 0.2, width: 0.4 });
    expect(weights).toEqual([1, 1, 2]);
    expect(resizedWeight(weights, 1, -1)).toBe(0.25);
    expect(resizedWeight(weights, 1, 1)).toBe(16);
    expect(resizedWeight([2], 0, 0.5)).toBe(2);
    expect(resizedWeight(weights, 2, 1)).toBe(2);
    expect(resizedWeight(weights, 2, 0.75)).toBe(1);
  });
});
