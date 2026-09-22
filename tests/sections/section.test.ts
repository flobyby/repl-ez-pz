import { describe, expect, it } from 'vitest';
import {
  createSection,
  sectionDurationInBeats,
} from '../../src/sections/lib/section.js';
import { createTiming, timeSignature } from '../../src/timing/lib/timing.js';
import {
  exampleVerse,
  examplePolymeterSection,
} from '../../src/sections/example.js';
import { createTrack } from '../../src/tracks/lib/track.js';
import { createDrumTrack } from '../../src/tracks/lib/drum-track.js';

describe('sections', () => {
  it('allows empty sections as timed silence', () => {
    const section = createSection({ name: 'Break', bars: 2 });
    expect(section.tracks).toEqual([]);
    expect(section.drums).toEqual([]);
    expect(sectionDurationInBeats(section, createTiming())).toBe(8);
  });
  it('uses song bars, preserving track meter overrides', () => {
    expect(sectionDurationInBeats(exampleVerse, createTiming())).toBe(16);
    expect(
      sectionDurationInBeats(examplePolymeterSection, createTiming()),
    ).toBe(8);
    expect(
      sectionDurationInBeats(
        examplePolymeterSection,
        createTiming(90, timeSignature(3)),
      ),
    ).toBe(6);
    expect(examplePolymeterSection.drums[0].timeSignature).toEqual(
      timeSignature(7),
    );
  });
  it('rejects blank names and nonpositive, fractional, or nonfinite lengths', () => {
    expect(() => createSection({ name: ' ', bars: 1 })).toThrow(RangeError);
    for (const bars of [0, -1, 0.5, NaN, Infinity])
      expect(() => createSection({ name: 'Verse', bars })).toThrow(RangeError);
  });
  it('rejects drum grids incompatible with the inherited song meter', () => {
    expect(() =>
      sectionDurationInBeats(exampleVerse, createTiming(100, timeSignature(3))),
    ).toThrow(RangeError);
  });
  it('copies nested parts so a section can safely reuse source tracks', () => {
    const track = createTrack({
      name: 'Notes',
      steps: [{ pitches: [{ note: 'C', octave: 4 }] }],
    });
    const drum = createDrumTrack({
      name: 'Drums',
      subdivisions: 1,
      hits: { kick: [0], snare: [], hiHat: [], rimshot: [] },
    });
    const inputs = [track];
    const section = createSection({
      name: 'Verse',
      bars: 4,
      tracks: inputs,
      drums: [drum],
    });
    inputs.pop();
    expect(section.tracks).toHaveLength(1);
    expect(section.tracks[0]).not.toBe(track);
    expect(section.tracks[0].steps[0].pitches[0]).not.toBe(
      track.steps[0].pitches[0],
    );
    expect(section.drums[0].hits.kick).not.toBe(drum.hits.kick);
  });
});
