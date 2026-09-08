import { describe, expect, it } from 'vitest';
import { polyphony } from '../../src/polyphony/lib/polyphony.js';
import { examplePolyphony } from '../../src/polyphony/example.js';
import {
  toStrudelPolyphony,
  toStrudelPolyphonySequence,
} from '../../src/polyphony/strudel.js';
import type { Pitch } from '../../src/voicings/lib/voicing.js';

describe('polyphony', () => {
  it('preserves pitches, octaves, and doubled notes independently of caller edits', () => {
    const pitches: { note: Pitch['note']; octave: number }[] = [
      { note: 'C', octave: 3 },
      { note: 'C', octave: 5 },
    ];
    const group = polyphony(pitches);
    pitches[0].octave = 6;
    pitches.pop();
    expect(group.pitches).toEqual([
      { note: 'C', octave: 3 },
      { note: 'C', octave: 5 },
    ]);
  });
  it('accepts silence and rejects fractional octaves', () => {
    expect(polyphony([]).pitches).toEqual([]);
    expect(() => polyphony([{ note: 'C', octave: 4.5 }])).toThrow(RangeError);
  });
});

describe('Strudel polyphony adapter', () => {
  it('serializes the example with simultaneous notes and a rest', () => {
    expect(toStrudelPolyphonySequence(examplePolyphony)).toBe(
      '<[c4] [c4,e4,g4] [c3,e4,g4,c5] ~>',
    );
  });
  it('preserves sharps and distinct octaves', () => {
    expect(
      toStrudelPolyphony(
        polyphony([
          { note: 'F#', octave: 3 },
          { note: 'A', octave: 4 },
        ]),
      ),
    ).toBe('[f#3,a4]');
  });
  it('renders empty sequences as silence', () => {
    expect(toStrudelPolyphonySequence([])).toBe('~');
  });
});
