import { describe, expect, it } from 'vitest';
import {
  createPattern,
  reversePattern,
  stretchPattern,
  polyphony,
  timedStep,
  beats,
  bars,
  piano,
  createTiming,
  timeSignature,
  trackStepDurationsInBeats,
  trackDurationInBeats,
  arrangementDurationInBeats,
} from '../../src/index.js';
import {
  examplePhrase,
  examplePatternVariations,
} from '../../src/patterns/example.js';

describe('pattern variations', () => {
  it('reverses note/rest steps with their durations while keeping simultaneous voice order', () => {
    const phrase = createPattern([
      timedStep(
        polyphony([
          { note: 'C', octave: 4 },
          { note: 'G', octave: 4 },
        ]),
        beats(1),
      ),
      timedStep(polyphony([]), beats(2)),
    ]);
    const reversed = reversePattern(phrase);
    expect(reversed.steps).toEqual([phrase.steps[1], phrase.steps[0]]);
    expect(reversed.steps[1].pitches).toEqual(phrase.steps[0].pitches);
    expect(reversePattern(reversed)).toEqual(phrase);
    expect(reversed.steps[1]).not.toBe(phrase.steps[0]);
    expect(reversed.steps[1].duration).not.toBe(phrase.steps[0].duration);
    expect(reversed.steps[1].pitches[0]).not.toBe(phrase.steps[0].pitches[0]);
  });
  it('stretches and compresses rhythm without changing pitches or rests', () => {
    const stretched = stretchPattern(examplePhrase, 2);
    expect(
      trackStepDurationsInBeats(
        piano({ steps: stretched.steps }),
        createTiming(),
      ),
    ).toEqual([1, 1, 2, 4]);
    expect(stretched.steps.map((step) => step.pitches)).toEqual(
      examplePhrase.steps.map((step) => step.pitches),
    );
    expect(stretchPattern(stretched, 0.5)).toEqual(examplePhrase);
    expect(stretched.steps[0].pitches[0]).not.toBe(
      examplePhrase.steps[0].pitches[0],
    );
    expect(
      trackDurationInBeats(
        piano({ steps: examplePhrase.steps }),
        createTiming(),
      ),
    ).toBe(4);
    expect(arrangementDurationInBeats(examplePatternVariations)).toBe(16);
  });
  it('materializes inherited durations and preserves bar units across destination meters', () => {
    const phrase = createPattern([
      polyphony([{ note: 'C', octave: 4 }]),
      timedStep(polyphony([]), bars(1)),
    ]);
    const stretched = stretchPattern(phrase, 2, beats(0.5));
    expect(stretched.steps.map((step) => step.duration)).toEqual([
      beats(1),
      bars(2),
    ]);
    expect(
      trackStepDurationsInBeats(
        piano({
          steps: stretched.steps,
          stepDuration: beats(99),
          timeSignature: timeSignature(3),
        }),
        createTiming(),
      ),
    ).toEqual([1, 6]);
    expect(stretchPattern(phrase, 2).steps[0].duration).toEqual(bars(2));
    expect(phrase.steps[0].duration).toBeUndefined();
  });
  it('supports empty input and rejects invalid factors, defaults, overflow, and underflow', () => {
    const empty = createPattern([]);
    expect(reversePattern(empty)).toEqual(empty);
    expect(stretchPattern(empty, 2)).toEqual(empty);
    for (const factor of [0, -1, NaN, Infinity])
      expect(() => stretchPattern(examplePhrase, factor)).toThrow(RangeError);
    expect(() => stretchPattern(examplePhrase, Number.MAX_VALUE)).toThrow(
      RangeError,
    );
    expect(() => stretchPattern(examplePhrase, Number.MIN_VALUE)).toThrow(
      RangeError,
    );
    expect(() => stretchPattern(empty, 2, { unit: 'beats', value: 0 })).toThrow(
      RangeError,
    );
  });
});
