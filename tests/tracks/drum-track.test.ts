import { describe, expect, it } from 'vitest';
import {
  createDrumTrack,
  drumTrackGridSize,
} from '../../src/tracks/lib/drum-track.js';
import {
  createTiming,
  timeSignature,
  beats,
} from '../../src/timing/lib/timing.js';
import { createTrack } from '../../src/tracks/lib/track.js';

const hits = { kick: [0], snare: [2], hiHat: [0, 1, 2], rimshot: [] };
describe('drum track timing', () => {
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
