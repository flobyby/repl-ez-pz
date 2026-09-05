import { describe, expect, it } from 'vitest';

import { Chord } from '../../src/chords/chord.js';

describe('Chord.major', () => {
  it('builds a G major triad', () => {
    const chord = Chord.major('G');

    expect(chord.notes).toEqual(['G', 'B', 'D']);
  });

  it('wraps around the chromatic scale', () => {
    const chord = Chord.major('B');

    expect(chord.notes).toEqual(['B', 'D#', 'F#']);
  });
});
