import { describe, expect, it } from 'vitest';
import {
  createDrumTrack,
  rotateDrumTrack,
  reverseDrumTrack,
  createTiming,
  timeSignature,
  DrumKit,
  arrangementDurationInBeats,
} from '../../src/index.js';
import {
  exampleTransformTrack,
  exampleDrumTransforms,
} from '../../src/drums/example.js';

const track = createDrumTrack({
  name: 'Test groove',
  subdivisions: 2,
  gain: 0.4,
  muted: true,
  kit: DrumKit.TR808,
  hits: { kick: [0, 7], snare: [2, 6], hiHat: [0, 2, 4, 6], rimshot: [] },
});

describe('drum transformations', () => {
  it('rotates and reverses over the entire multi-bar phrase', () => {
    const phrase = createDrumTrack({
      ...track,
      bars: 2,
      hits: { ...track.hits, kick: [0, 15] },
    });
    expect(rotateDrumTrack(phrase, 2).hits.kick).toEqual([1, 2]);
    expect(reverseDrumTrack(phrase).hits.snare).toEqual([9, 13]);
    expect(reverseDrumTrack(phrase).bars).toBe(2);
    expect(reverseDrumTrack(reverseDrumTrack(phrase))).toEqual(phrase);
  });
  it('rotates forward and backward with wrapping and sorted hits', () => {
    expect(rotateDrumTrack(track, 2).hits).toEqual({
      kick: [1, 2],
      snare: [0, 4],
      hiHat: [0, 2, 4, 6],
      rimshot: [],
    });
    expect(rotateDrumTrack(track, -2).hits.kick).toEqual([5, 6]);
    expect(rotateDrumTrack(track, 10)).toEqual(rotateDrumTrack(track, 2));
    expect(rotateDrumTrack(track, 8)).toEqual(track);
    expect(rotateDrumTrack(track, Number.MAX_SAFE_INTEGER)).toEqual(
      rotateDrumTrack(track, 7),
    );
  });

  it('mirrors individual slots and is reversible', () => {
    expect(reverseDrumTrack(track).hits).toEqual({
      kick: [0, 7],
      snare: [1, 5],
      hiHat: [1, 3, 5, 7],
      rimshot: [],
    });
    expect(reverseDrumTrack(reverseDrumTrack(track))).toEqual(track);
    expect(rotateDrumTrack(rotateDrumTrack(track, 3), -3)).toEqual(track);
  });

  it('uses inherited meter, explicit overrides, and compound meters', () => {
    const sparse = createDrumTrack({
      ...track,
      hits: { kick: [0], snare: [], hiHat: [], rimshot: [] },
    });
    const triple = createTiming(100, timeSignature(3));
    expect(rotateDrumTrack(sparse, -1, triple).hits.kick).toEqual([5]);
    expect(reverseDrumTrack(sparse, triple).hits.kick).toEqual([5]);
    const explicit = createDrumTrack({
      ...sparse,
      timeSignature: timeSignature(7),
    });
    expect(reverseDrumTrack(explicit, triple).hits.kick).toEqual([13]);
    expect(
      reverseDrumTrack(sparse, createTiming(100, timeSignature(6, 8))).hits
        .kick,
    ).toEqual([5]);
  });

  it('preserves track settings and returns independent copies, including empty voices', () => {
    const result = rotateDrumTrack(track, 0);
    expect(result).toEqual(track);
    expect(result.hits.kick).not.toBe(track.hits.kick);
    expect(result.hits.rimshot).not.toBe(track.hits.rimshot);
    expect(track.hits.kick).toEqual([0, 7]);
    expect(arrangementDurationInBeats(exampleDrumTransforms)).toBe(24);
    expect(reverseDrumTrack(exampleTransformTrack).timeSignature).toEqual(
      exampleTransformTrack.timeSignature,
    );
  });

  it('rejects invalid shifts, out-of-bar input hits, and fractional grids', () => {
    for (const slots of [0.5, Infinity, NaN])
      expect(() => rotateDrumTrack(track, slots)).toThrow(RangeError);
    const bad = createDrumTrack({
      ...track,
      hits: { ...track.hits, kick: [8] },
    });
    expect(() => rotateDrumTrack(bad, -1)).toThrow(RangeError);
    expect(() => reverseDrumTrack(bad)).toThrow(RangeError);
    const fractional = createDrumTrack({
      ...track,
      subdivisions: 1,
      timeSignature: timeSignature(3, 8),
    });
    expect(() => reverseDrumTrack(fractional)).toThrow(RangeError);
  });
});
