import { describe, expect, it } from 'vitest';

import { Chord } from '../../src/chords/chord.js';
import { toStrudelChord } from '../../src/chords/strudel.js';

describe('toStrudelChord', () => {
  it('formats a major seventh chord as a Strudel polyphonic-note group', () => {
    expect(toStrudelChord(Chord.major7('C'), 4)).toBe('<c4 e4 g4 b4>');
  });

  it('preserves sharps when formatting notes', () => {
    expect(toStrudelChord(Chord.minor('C#'), 3)).toBe('<c#3 e3 g#3>');
  });
});
