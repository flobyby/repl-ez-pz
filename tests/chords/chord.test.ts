import { describe, expect, it } from 'vitest';

import { Chord } from '../../src/chords/chord.js';

describe('diminished sevenths', () => {
  it('distinguishes half-diminished and fully diminished sevenths', () => {
    expect(Chord.halfDiminished7('B').notes).toEqual(['B', 'D', 'F', 'A']);
    expect(Chord.diminished7('B').notes).toEqual(['B', 'D', 'F', 'G#']);
  });
  it('uses sharp enharmonic spellings across octave boundaries', () => {
    expect(Chord.halfDiminished7('G#').notes).toEqual(['G#', 'B', 'D', 'F#']);
    expect(Chord.diminished7('G#').notes).toEqual(['G#', 'B', 'D', 'F']);
    expect(Chord.diminished7('C').notes).toEqual(['C', 'D#', 'F#', 'A']);
  });
});

describe('minor and dominant sevenths', () => {
  it('distinguishes minor and major thirds while sharing the minor seventh', () => {
    expect(Chord.minor7('C').notes).toEqual(['C', 'D#', 'G', 'A#']);
    expect(Chord.dominant7('C').notes).toEqual(['C', 'E', 'G', 'A#']);
    expect(Chord.major7('C').notes).toEqual(['C', 'E', 'G', 'B']);
  });
  it('wraps seventh chords across the chromatic scale', () => {
    expect(Chord.minor7('B').notes).toEqual(['B', 'D', 'F#', 'A']);
    expect(Chord.dominant7('G#').notes).toEqual(['G#', 'C', 'D#', 'F#']);
  });
});

describe('Chord.diminished', () => {
  it('builds diminished triads across the octave boundary', () => {
    expect(Chord.diminished('B').notes).toEqual(['B', 'D', 'F']);
    expect(Chord.diminished('C#').notes).toEqual(['C#', 'E', 'G']);
    expect(Chord.diminished('G#').notes).toEqual(['G#', 'B', 'D']);
  });
});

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

describe('Chord.minor', () => {
  it('builds an A minor triad', () => {
    const chord = Chord.minor('A');

    expect(chord.notes).toEqual(['A', 'C', 'E']);
  });
});

describe('Chord.major7', () => {
  it('builds a C major seventh chord', () => {
    const chord = Chord.major7('C');

    expect(chord.notes).toEqual(['C', 'E', 'G', 'B']);
  });

  it('wraps the major seventh around the chromatic scale', () => {
    const chord = Chord.major7('G#');

    expect(chord.notes).toEqual(['G#', 'C', 'D#', 'G']);
  });
});
