import { describe, expect, it } from 'vitest';
import {
  bars,
  beats,
  beatsPerBar,
  createTiming,
  durationInBeats,
  durationInSeconds,
  timeSignature,
} from '../../src/timing/lib/timing.js';

describe('musical timing', () => {
  it('defaults to 120 BPM in 4/4', () => {
    expect(createTiming()).toEqual({
      bpm: 120,
      timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    });
    expect(durationInSeconds(bars(1), createTiming())).toBe(2);
  });
  it('keeps quarter-note tempo constant in 4/4, 7/4, and 6/8', () => {
    expect(
      durationInSeconds(bars(1), createTiming(120, timeSignature(7))),
    ).toBe(3.5);
    expect(beatsPerBar(timeSignature(6, 8))).toBe(3);
    expect(
      durationInSeconds(bars(1), createTiming(120, timeSignature(6, 8))),
    ).toBe(1.5);
  });
  it('supports three notes over two beats and fractional bar durations', () => {
    expect(durationInBeats(beats(2 / 3), timeSignature(4)) * 3).toBe(2);
    expect(durationInBeats(bars(0.5), timeSignature(7))).toBe(3.5);
  });
  it('realigns seven 4/4 bars with four 7/4 bars after 28 beats', () => {
    expect(durationInBeats(bars(7), timeSignature(4))).toBe(28);
    expect(durationInBeats(bars(4), timeSignature(7))).toBe(28);
  });
  it('rejects invalid tempos, durations and signatures', () => {
    for (const value of [0, -1, NaN, Infinity]) {
      expect(() => createTiming(value)).toThrow(RangeError);
      expect(() => beats(value)).toThrow(RangeError);
      expect(() => bars(value)).toThrow(RangeError);
      expect(() => timeSignature(value)).toThrow(RangeError);
    }
    expect(() => timeSignature(3.5)).toThrow(RangeError);
  });
});
