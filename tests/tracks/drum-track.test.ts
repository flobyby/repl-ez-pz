import { describe, expect, it } from 'vitest';
import {
  createDrumTrack,
  drumTrackGridSize,
  drumTrackDurationInBeats,
} from '../../src/tracks/lib/drum-track.js';
import {
  createTiming,
  timeSignature,
  beats,
} from '../../src/timing/lib/timing.js';
import { createTrack } from '../../src/tracks/lib/track.js';

const hits = { kick: [0], snare: [2], hiHat: [0, 1, 2], rimshot: [] };
describe('drum track timing', () => {
  it('supports multi-bar phrases with inherited and explicit meters', () => {
    const track = createDrumTrack({
      name: 'Phrase',
      bars: 2,
      subdivisions: 2,
      hits: { kick: [0, 8], snare: [14], hiHat: [], rimshot: [] },
    });
    expect(drumTrackGridSize(track, createTiming())).toBe(16);
    expect(drumTrackDurationInBeats(track, createTiming())).toBe(8);
    const triple = createDrumTrack({
      ...track,
      hits: { ...track.hits, snare: [10] },
    });
    expect(drumTrackGridSize(triple, createTiming(100, timeSignature(3)))).toBe(
      12,
    );
    expect(
      drumTrackDurationInBeats(triple, createTiming(100, timeSignature(6, 8))),
    ).toBe(6);
    expect(
      drumTrackDurationInBeats(
        createDrumTrack({ ...track, timeSignature: timeSignature(7) }),
        createTiming(),
      ),
    ).toBe(14);
  });

  it('validates whole-bar counts, total grid bounds, and integral per-bar grids', () => {
    for (const bars of [0, -1, 0.5, NaN, Infinity])
      expect(() =>
        createDrumTrack({ name: 'Bad', bars, hits, subdivisions: 1 }),
      ).toThrow(RangeError);
    const phrase = createDrumTrack({
      name: 'Phrase',
      bars: 2,
      hits: { ...hits, kick: [8] },
      subdivisions: 1,
    });
    expect(() => drumTrackGridSize(phrase, createTiming())).toThrow(RangeError);
    expect(() =>
      drumTrackGridSize(
        createDrumTrack({ ...phrase, bars: Number.MAX_SAFE_INTEGER }),
        createTiming(),
      ),
    ).toThrow(RangeError);
    expect(() =>
      drumTrackGridSize(phrase, createTiming(100, timeSignature(3, 8))),
    ).toThrow(RangeError);
    const silent = createDrumTrack({
      ...phrase,
      hits: { kick: [], snare: [], hiHat: [], rimshot: [] },
    });
    expect(drumTrackDurationInBeats(silent, createTiming())).toBe(8);
  });
  it('inherits the meter unless overridden', () => {
    const track = createDrumTrack({ name: 'Drums', hits, subdivisions: 1 });
    expect(drumTrackGridSize(track, createTiming())).toBe(4);
    expect(drumTrackGridSize(track, createTiming(120, timeSignature(3)))).toBe(
      3,
    );
    expect(
      drumTrackGridSize(
        createDrumTrack({ ...track, timeSignature: timeSignature(7) }),
        createTiming(),
      ),
    ).toBe(7);
  });
  it('rejects hits beyond the inherited bar instead of silently dropping them', () => {
    const track = createDrumTrack({
      name: 'Drums',
      hits: { ...hits, kick: [6] },
      subdivisions: 1,
    });
    expect(() => drumTrackGridSize(track, createTiming())).toThrow(RangeError);
    expect(drumTrackGridSize(track, createTiming(120, timeSignature(7)))).toBe(
      7,
    );
  });
  it('rejects negative, fractional, and duplicated hit positions and invalid grids', () => {
    for (const kick of [[-1], [0.5], [0, 0]])
      expect(() =>
        createDrumTrack({
          name: 'Drums',
          hits: { ...hits, kick },
          subdivisions: 1,
        }),
      ).toThrow(RangeError);
    expect(() =>
      createDrumTrack({ name: 'Drums', hits, subdivisions: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      drumTrackGridSize(
        createDrumTrack({ name: 'Drums', hits, subdivisions: 1 }),
        createTiming(120, timeSignature(3, 8)),
      ),
    ).toThrow(RangeError);
  });
  it('copies hit data, meter overrides and pitched step durations', () => {
    const source = { ...hits, kick: [0] };
    const meter = { beatsPerBar: 7, beatUnit: 4 as const };
    const drums = createDrumTrack({
      name: 'Drums',
      hits: source,
      subdivisions: 1,
      timeSignature: meter,
    });
    const pitched = createTrack({
      name: 'Notes',
      steps: [],
      timeSignature: meter,
      stepDuration: beats(0.5),
    });
    source.kick.push(1);
    meter.beatsPerBar = 3;
    expect(drums.hits.kick).toEqual([0]);
    expect(drums.timeSignature?.beatsPerBar).toBe(7);
    expect(pitched.timeSignature?.beatsPerBar).toBe(7);
    expect(pitched.stepDuration).toEqual(beats(0.5));
  });
});
