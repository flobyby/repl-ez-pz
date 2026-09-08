import { describe, expect, it } from 'vitest';
import { createProgression } from '../../src/progressions/lib/progression.js';
import {
  exampleDegrees,
  exampleProgression,
} from '../../src/progressions/example.js';
import { toStrudelProgression } from '../../src/progressions/strudel.js';

describe('createProgression', () => {
  it('resolves the example in C major', () => {
    expect(exampleProgression.map((chord) => chord.notes)).toEqual([
      ['C', 'E', 'G'],
      ['G', 'B', 'D'],
      ['F', 'A', 'C'],
      ['A', 'C', 'E'],
    ]);
  });

  it('transposes the same degrees into G major', () => {
    expect(
      createProgression('G', exampleDegrees).map((chord) => chord.notes),
    ).toEqual([
      ['G', 'B', 'D'],
      ['D', 'F#', 'A'],
      ['C', 'E', 'G'],
      ['E', 'G', 'B'],
    ]);
  });

  it('uses case to distinguish major and minor qualities', () => {
    expect(
      createProgression('C', ['VI', 'vi']).map((chord) => chord.notes),
    ).toEqual([
      ['A', 'C#', 'E'],
      ['A', 'C', 'E'],
    ]);
  });

  it('resolves all seven degree roots and wraps at the octave', () => {
    expect(
      createProgression('B', ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']).map(
        (chord) => chord.root,
      ),
    ).toEqual(['B', 'C#', 'D#', 'E', 'F#', 'G#', 'A#']);
  });

  it('preserves repeated degrees and accepts an empty progression', () => {
    expect(
      createProgression('C', ['ii', 'ii']).map((chord) => chord.notes),
    ).toEqual([
      ['D', 'F', 'A'],
      ['D', 'F', 'A'],
    ]);
    expect(createProgression('C', [])).toEqual([]);
  });
});

describe('toStrudelProgression', () => {
  it('groups simultaneous notes and sequences chords across cycles', () => {
    expect(toStrudelProgression(exampleProgression, 4)).toBe(
      '<[c4,e4,g4] [g4,b4,d4] [f4,a4,c4] [a4,c4,e4]>',
    );
  });

  it('renders an empty progression as silence', () => {
    expect(toStrudelProgression([], 3)).toBe('~');
  });
});
