import { describe, expect, it } from 'vitest';
import { createProgression } from '../../src/progressions/lib/progression.js';
import {
  exampleDegrees,
  exampleProgression,
  exampleMinorProgression,
  exampleAlteredProgression,
  exampleMinorModes,
  exampleSeventhProgression,
  exampleDiminishedSevenths,
} from '../../src/progressions/example.js';
import { toStrudelProgression } from '../../src/progressions/strudel.js';

describe('createProgression', () => {
  it('resolves half-diminished and fully diminished seventh degrees in minor harmony', () => {
    expect(exampleDiminishedSevenths.map((chord) => chord.notes)).toEqual([
      ['B', 'D', 'F', 'A'],
      ['E', 'G#', 'B', 'D'],
      ['A', 'C', 'E', 'G'],
      ['G#', 'B', 'D', 'F'],
    ]);
  });
  it('retains diminished triads and supports altered diminished seventh roots', () => {
    expect(
      createProgression('C', ['vii°', 'vii°7', 'viiø7']).map(
        (chord) => chord.notes,
      ),
    ).toEqual([
      ['B', 'D', 'F'],
      ['B', 'D', 'F', 'G#'],
      ['B', 'D', 'F', 'A'],
    ]);
    expect(
      createProgression('C', ['#ivø7', 'bii°7']).map((chord) => chord.notes),
    ).toEqual([
      ['F#', 'A', 'C', 'E'],
      ['C#', 'E', 'G', 'A#'],
    ]);
    expect(
      createProgression('G', ['iiø7', 'vii°7']).map((chord) => chord.root),
    ).toEqual(['A', 'F#']);
  });
  it('builds ii7–V7–Imaj7 with explicit seventh qualities', () => {
    expect(exampleSeventhProgression.map((chord) => chord.notes)).toEqual([
      ['D', 'F', 'A', 'C'],
      ['G', 'B', 'D', 'F'],
      ['C', 'E', 'G', 'B'],
      ['C', 'E', 'G', 'B'],
    ]);
    expect(
      createProgression('C', ['I7', 'i7', 'Imaj7']).map((chord) => chord.notes),
    ).toEqual([
      ['C', 'E', 'G', 'A#'],
      ['C', 'D#', 'G', 'A#'],
      ['C', 'E', 'G', 'B'],
    ]);
  });
  it('combines seventh suffixes with alterations, minor roots, and transposition', () => {
    expect(
      createProgression('C', ['bVII7', '#iv7', 'bIImaj7']).map(
        (chord) => chord.notes,
      ),
    ).toEqual([
      ['A#', 'D', 'F', 'G#'],
      ['F#', 'A', 'C#', 'E'],
      ['C#', 'F', 'G#', 'C'],
    ]);
    expect(
      createProgression('A', ['i7', 'V7'], { mode: 'minor' }).map(
        (chord) => chord.notes,
      ),
    ).toEqual([
      ['A', 'C', 'E', 'G'],
      ['E', 'G#', 'B', 'D'],
    ]);
    expect(
      createProgression('G', ['ii7', 'V7', 'Imaj7']).map((chord) => chord.root),
    ).toEqual(['A', 'D', 'G']);
  });
  it('resolves all harmonic-minor and ascending melodic-minor degree roots', () => {
    const degrees = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;
    expect(
      createProgression('A', degrees, { mode: 'harmonicMinor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G#']);
    expect(
      createProgression('A', degrees, { mode: 'melodicMinor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['A', 'B', 'C', 'D', 'E', 'F#', 'G#']);
    expect(
      createProgression('F#', degrees, { mode: 'harmonicMinor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['F#', 'G#', 'A', 'B', 'C#', 'D', 'F']);
  });

  it('retains explicit qualities and applies alterations to each selected scale', () => {
    expect(
      createProgression('A', ['VI', 'vi', 'vii°', 'bVII'], {
        mode: 'melodicMinor',
      }).map((chord) => chord.notes),
    ).toEqual([
      ['F#', 'A#', 'C#'],
      ['F#', 'A', 'C#'],
      ['G#', 'B', 'D'],
      ['G', 'B', 'D'],
    ]);
    expect(
      createProgression('A', ['bVII', '#VI'], { mode: 'harmonicMinor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['G', 'F#']);
  });

  it('compares minor modes in the feature example', () => {
    expect(
      exampleMinorModes.map(({ chords }) => chords.map((chord) => chord.root)),
    ).toEqual([
      ['A', 'F', 'G', 'A'],
      ['A', 'F', 'G#', 'A'],
      ['A', 'F#', 'G#', 'A'],
    ]);
    expect(createProgression('A', [], { mode: 'harmonicMinor' })).toEqual([]);
    expect(createProgression('A', [], { mode: 'melodicMinor' })).toEqual([]);
  });

  it('uses the ascending melodic-minor scale regardless of degree order', () => {
    expect(
      createProgression('A', ['VII', 'VI', 'V'], { mode: 'melodicMinor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['G#', 'F#', 'E']);
  });
  it('builds the borrowed-chord example with sharp-only spellings', () => {
    expect(exampleAlteredProgression.map((chord) => chord.notes)).toEqual([
      ['C', 'E', 'G'],
      ['A#', 'D', 'F'],
      ['G#', 'C', 'D#'],
      ['F', 'A', 'C'],
    ]);
  });

  it('alters roots while retaining explicit major, minor, and diminished qualities', () => {
    expect(
      createProgression('C', ['bII', 'bii', '#iv°']).map(
        (chord) => chord.notes,
      ),
    ).toEqual([
      ['C#', 'F', 'G#'],
      ['C#', 'E', 'G#'],
      ['F#', 'A', 'C'],
    ]);
  });

  it('wraps alterations across both sides of the chromatic scale', () => {
    expect(
      createProgression('C', ['bI', '#VII']).map((chord) => chord.root),
    ).toEqual(['B', 'C']);
    expect(
      createProgression('B', ['#I', 'bII']).map((chord) => chord.root),
    ).toEqual(['C', 'C']);
  });

  it('applies alterations relative to the selected minor scale and tonic', () => {
    expect(
      createProgression('A', ['VII', '#VII', 'bVI', '#vii°'], {
        mode: 'minor',
      }).map((chord) => chord.notes),
    ).toEqual([
      ['G', 'B', 'D'],
      ['G#', 'C', 'D#'],
      ['E', 'G#', 'B'],
      ['G#', 'B', 'D'],
    ]);
    expect(
      createProgression('G', ['I', 'bVII', 'bVI', 'IV']).map(
        (chord) => chord.root,
      ),
    ).toEqual(['G', 'F', 'D#', 'C']);
  });
  it('builds the minor example with diminished supertonic and major dominant', () => {
    expect(exampleMinorProgression.map((chord) => chord.notes)).toEqual([
      ['A', 'C', 'E'],
      ['D', 'F', 'A'],
      ['B', 'D', 'F'],
      ['E', 'G#', 'B'],
      ['A', 'C', 'E'],
    ]);
  });

  it('resolves all natural-minor roots and transposes into sharp keys', () => {
    expect(
      createProgression('A', ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'], {
        mode: 'minor',
      }).map((chord) => chord.root),
    ).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    expect(
      createProgression('F#', ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'], {
        mode: 'minor',
      }).map((chord) => chord.root),
    ).toEqual(['F#', 'G#', 'A', 'B', 'C#', 'D', 'E']);
  });

  it('keeps quality explicit in either mode and supports diminished major-key degrees', () => {
    expect(
      createProgression('A', ['v', 'V'], { mode: 'minor' }).map(
        (chord) => chord.notes,
      ),
    ).toEqual([
      ['E', 'G', 'B'],
      ['E', 'G#', 'B'],
    ]);
    expect(createProgression('C', ['vii°'])[0].notes).toEqual(['B', 'D', 'F']);
    expect(createProgression('C', ['I', 'vi'], { mode: 'major' })).toEqual(
      createProgression('C', ['I', 'vi']),
    );
  });

  it('accepts empty minor progressions and preserves input degrees', () => {
    const degrees = Object.freeze(['i', 'ii°', 'i'] as const);
    expect(
      createProgression('A', degrees, { mode: 'minor' }).map(
        (chord) => chord.root,
      ),
    ).toEqual(['A', 'B', 'A']);
    expect(degrees).toEqual(['i', 'ii°', 'i']);
    expect(createProgression('A', [], { mode: 'minor' })).toEqual([]);
  });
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
  it('serializes minor and diminished chords using the existing adapter', () => {
    expect(toStrudelProgression(exampleMinorProgression, 4)).toBe(
      '<[a4,c4,e4] [d4,f4,a4] [b4,d4,f4] [e4,g#4,b4] [a4,c4,e4]>',
    );
  });
  it('groups simultaneous notes and sequences chords across cycles', () => {
    expect(toStrudelProgression(exampleProgression, 4)).toBe(
      '<[c4,e4,g4] [g4,b4,d4] [f4,a4,c4] [a4,c4,e4]>',
    );
  });

  it('renders an empty progression as silence', () => {
    expect(toStrudelProgression([], 3)).toBe('~');
  });
});
