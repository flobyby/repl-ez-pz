import { describe, expect, it } from 'vitest';
import {
  createPattern,
  repeatPattern,
  transposePattern,
  polyphony,
  timedStep,
  beats,
  bars,
  piano,
  createTiming,
  timeSignature,
  trackStepDurationsInBeats,
  arrangementDurationInBeats,
} from '../../src/index.js';
import { examplePhrase, examplePatterns } from '../../src/patterns/example.js';

describe('reusable patterns', () => {
  it('copies caller pitches and duration overrides', () => {
    const pitch = { note: 'C' as const, octave: 4 };
    const duration = { unit: 'beats' as const, value: 1 };
    const steps = [{ pitches: [pitch], duration }];
    const pattern = createPattern(steps);
    pitch.octave = 5;
    duration.value = 2;
    steps.length = 0;
    expect(pattern.steps).toEqual([
      { pitches: [{ note: 'C', octave: 4 }], duration: beats(1) },
    ]);
  });

  it('repeats the entire phrase including rests, with independent copies', () => {
    const repeated = repeatPattern(examplePhrase, 2);
    expect(repeated.steps).toEqual([
      ...examplePhrase.steps,
      ...examplePhrase.steps,
    ]);
    expect(repeated.steps[0]).not.toBe(repeated.steps[4]);
    expect(repeated.steps[0].pitches[0]).not.toBe(repeated.steps[4].pitches[0]);
    expect(repeated.steps[0].duration).not.toBe(repeated.steps[4].duration);
    expect(repeated.steps[0]).not.toBe(examplePhrase.steps[0]);
    expect(arrangementDurationInBeats(examplePatterns)).toBe(16);
  });

  it('transposes chords, doubled voices, and negative octaves without changing rhythm', () => {
    const phrase = createPattern([
      timedStep(
        polyphony([
          { note: 'B', octave: 3 },
          { note: 'D', octave: 4 },
          { note: 'B', octave: 3 },
        ]),
        beats(2),
      ),
      timedStep(polyphony([]), bars(1)),
    ]);
    expect(transposePattern(phrase, 2).steps[0]).toEqual({
      pitches: [
        { note: 'C#', octave: 4 },
        { note: 'E', octave: 4 },
        { note: 'C#', octave: 4 },
      ],
      duration: beats(2),
    });
    expect(transposePattern(phrase, -12).steps[1]).toEqual(phrase.steps[1]);
    expect(transposePattern(transposePattern(phrase, 7), -7)).toEqual(phrase);
    expect(
      transposePattern(
        createPattern([polyphony([{ note: 'C', octave: 0 }])]),
        -1,
      ).steps[0].pitches,
    ).toEqual([{ note: 'B', octave: -1 }]);
    expect(transposePattern(phrase, 0)).toEqual(phrase);
  });

  it('keeps inherited durations and bar durations tied to the destination track meter', () => {
    const phrase = transposePattern(
      createPattern([
        polyphony([{ note: 'C', octave: 4 }]),
        timedStep(polyphony([]), bars(1)),
        timedStep(polyphony([{ note: 'E', octave: 4 }]), beats(1)),
      ]),
      5,
    );
    const track = piano({
      steps: phrase.steps,
      stepDuration: beats(0.5),
      timeSignature: timeSignature(3),
    });
    expect(trackStepDurationsInBeats(track, createTiming())).toEqual([
      0.5, 3, 1,
    ]);
    expect(phrase.steps[0].duration).toBeUndefined();
  });

  it('handles empty patterns and rejects invalid repeat counts or transpositions', () => {
    const empty = createPattern([]);
    expect(repeatPattern(empty, Number.MAX_SAFE_INTEGER)).toEqual(empty);
    expect(transposePattern(empty, -3)).toEqual(empty);
    for (const count of [0, -1, 0.5, Infinity, NaN])
      expect(() => repeatPattern(examplePhrase, count)).toThrow(RangeError);
    expect(() => repeatPattern(examplePhrase, Number.MAX_SAFE_INTEGER)).toThrow(
      RangeError,
    );
    for (const shift of [0.5, Infinity, NaN])
      expect(() => transposePattern(examplePhrase, shift)).toThrow(RangeError);
    expect(() =>
      transposePattern(examplePhrase, Number.MAX_SAFE_INTEGER),
    ).toThrow(RangeError);
    expect(() =>
      createPattern([{ pitches: [], duration: { unit: 'beats', value: 0 } }]),
    ).toThrow(RangeError);
  });
});
