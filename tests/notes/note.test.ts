import { describe, expect, it } from 'vitest';
import {
  Chord,
  normalizeNote,
  createProgression,
  type NoteInput,
  type FlatNote,
} from '../../src/index.js';
import { exampleFlatKey, exampleFlatPitch } from '../../src/notes/example.js';

describe('flat-note inputs', () => {
  it('normalizes all single flats and preserves canonical pitch classes', () => {
    const flats = [
      'Ab',
      'Bb',
      'Cb',
      'Db',
      'Eb',
      'Fb',
      'Gb',
    ] as const satisfies readonly FlatNote[];
    expect(flats.map(normalizeNote)).toEqual([
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E',
      'F#',
    ]);
    for (const note of [
      'C',
      'C#',
      'D',
      'D#',
      'E',
      'F',
      'F#',
      'G',
      'G#',
      'A',
      'A#',
      'B',
    ] as const)
      expect(normalizeNote(note)).toBe(note);
    expect(exampleFlatPitch).toEqual({ note: 'D#', octave: 4 });
  });
  it('accepts flat roots in every chord factory with canonical roots and tones', () => {
    for (const factory of [
      Chord.major,
      Chord.minor,
      Chord.diminished,
      Chord.major7,
      Chord.minor7,
      Chord.dominant7,
      Chord.halfDiminished7,
      Chord.diminished7,
    ])
      expect(factory('Bb')).toEqual(factory('A#'));
    expect(Chord.major('Db').notes).toEqual(['C#', 'F', 'G#']);
    expect(Chord.major('Cb').root).toBe('B');
    expect(Chord.minor7('Fb').root).toBe('E');
  });
  it('transposes seventh progressions from flat tonics', () => {
    expect(exampleFlatKey.map((chord) => chord.notes)).toEqual([
      ['C', 'D#', 'G', 'A#'],
      ['F', 'A', 'C', 'D#'],
      ['A#', 'D', 'F', 'A'],
      ['A#', 'D', 'F', 'A'],
    ]);
    expect(createProgression('Eb', ['I', 'bVII', 'vi'])).toEqual(
      createProgression('D#', ['I', 'bVII', 'vi']),
    );
    expect(
      createProgression('Bb', ['i7', 'iiø7', 'V7'], { mode: 'harmonicMinor' }),
    ).toEqual(
      createProgression('A#', ['i7', 'iiø7', 'V7'], { mode: 'harmonicMinor' }),
    );
  });
  it('rejects unsupported names at runtime before constructing composition data', () => {
    for (const invalid of ['H', 'Bbb', 'eb', '', 'toString'])
      expect(() => normalizeNote(invalid as NoteInput)).toThrow(RangeError);
    expect(() => Chord.major('H' as NoteInput)).toThrow(RangeError);
    expect(() => createProgression('H' as NoteInput, [])).toThrow(RangeError);
  });
});
