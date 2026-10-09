import { describe, expect, it } from 'vitest';
import { Chord } from '../../src/chords/chord.js';
import { voiceChord } from '../../src/voicings/lib/voicing.js';
import {
  exampleVoicings,
  exampleDrop2Voicings,
} from '../../src/voicings/example.js';

const names = (pitches: ReturnType<typeof voiceChord>) =>
  pitches.map(({ note, octave }) => `${note}${octave}`);

describe('voiceChord', () => {
  it('drops the second-highest voice in triads, inversions, and sevenths', () => {
    expect(exampleDrop2Voicings.map(names)).toEqual([
      ['E3', 'C4', 'G4'],
      ['G3', 'E4', 'C5'],
      ['G3', 'C4', 'E4', 'B4'],
    ]);
    expect(names(voiceChord(Chord.major('G'), { spacing: 'drop2' }))).toEqual([
      'B3',
      'G4',
      'D5',
    ]);
  });

  it('applies custom offsets after drop-2 and returns sorted pitches', () => {
    expect(
      names(
        voiceChord(Chord.major('C'), {
          spacing: 'drop2',
          octaveOffsets: [0, 1, 0],
        }),
      ),
    ).toEqual(['C4', 'E4', 'G4']);
    expect(voiceChord(Chord.major('C'), { spacing: 'closed' })).toEqual(
      voiceChord(Chord.major('C')),
    );
  });
  it('builds the documented inversions and open voicing', () => {
    expect(exampleVoicings.map(names)).toEqual([
      ['C4', 'E4', 'G4'],
      ['E4', 'G4', 'C5'],
      ['G3', 'C4', 'E4'],
      ['C3', 'G3', 'E4'],
    ]);
  });
  it('crosses octaves within root-position and inverted chords', () => {
    expect(names(voiceChord(Chord.major('G')))).toEqual(['G4', 'B4', 'D5']);
    expect(names(voiceChord(Chord.major('G'), { inversion: 2 }))).toEqual([
      'D5',
      'G5',
      'B5',
    ]);
    expect(names(voiceChord(Chord.minor('A')))).toEqual(['A4', 'C5', 'E5']);
  });
  it('supports the third inversion of a seventh chord', () => {
    expect(names(voiceChord(Chord.major7('C'), { inversion: 3 }))).toEqual([
      'B4',
      'C5',
      'E5',
      'G5',
    ]);
  });
  it('rejects invalid inversions, octaves, and offsets', () => {
    for (const inversion of [-1, 3, 0.5, NaN])
      expect(() => voiceChord(Chord.major('C'), { inversion })).toThrow(
        RangeError,
      );
    expect(() => voiceChord(Chord.major('C'), { octave: Infinity })).toThrow(
      RangeError,
    );
    expect(() => voiceChord(Chord.major('C'), { octaveOffsets: [0] })).toThrow(
      RangeError,
    );
    expect(() =>
      voiceChord(Chord.major('C'), { octaveOffsets: [0, 0.5, 0] }),
    ).toThrow(RangeError);
  });
  it('does not mutate the chord or caller options', () => {
    const chord = Chord.major('C');
    const offsets = Object.freeze([0, 1, 0]);
    voiceChord(chord, { inversion: 1, octaveOffsets: offsets });
    expect(chord.notes).toEqual(['C', 'E', 'G']);
    expect(offsets).toEqual([0, 1, 0]);
  });
});
