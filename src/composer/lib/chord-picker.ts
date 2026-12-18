import {
  chromaticNotes,
  type Note,
  type NoteInput,
} from '../../notes/lib/note.js';
import {
  createProgression,
  type Degree,
  type ProgressionMode,
} from '../../progressions/lib/progression.js';

export const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export const accidentals = { '': '♮', b: '♭', '#': '♯' } as const;
const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;
export const qualities = {
  major: ['Major', ''],
  minor: ['Minor', 'm'],
  dominant7: ['7 · Dominant', '7'],
  major7: ['Major 7', 'maj7'],
  minor7: ['Minor 7', 'm7'],
  dominant9: ['9 · Dominant', '9'],
  major9: ['Major 9', 'maj9'],
  minor9: ['Minor 9', 'm9'],
  diminished: ['Diminished', '°'],
  diminished7: ['Diminished 7', '°7'],
  halfDiminished7: ['Half-dim 7', 'ø7'],
} as const;
type Quality = keyof typeof qualities;
type Letter = (typeof letters)[number];
type Accidental = keyof typeof accidentals;
export interface ChordChoice {
  letter: Letter;
  accidental: Accidental;
  quality: Quality;
}
function variants(upper: (typeof numerals)[number]) {
  const lower = upper.toLowerCase() as Lowercase<typeof upper>;
  return {
    major: upper,
    minor: lower,
    dominant7: `${upper}7`,
    major7: `${upper}maj7`,
    minor7: `${lower}7`,
    dominant9: `${upper}9`,
    major9: `${upper}maj9`,
    minor9: `${lower}9`,
    diminished: `${lower}°`,
    diminished7: `${lower}°7`,
    halfDiminished7: `${lower}ø7`,
  } as const satisfies Record<Quality, Degree>;
}
const alterations = ['', 'b', '#'] as const;
const forms = numerals.flatMap((numeral) => {
  const values = variants(numeral);
  return (Object.keys(values) as Quality[]).flatMap((quality) =>
    alterations.map((prefix) => ({
      numeral,
      prefix,
      quality,
      degree: `${prefix}${values[quality]}` as Degree,
    })),
  );
});
export const projectDegrees: readonly Degree[] = forms.map(
  (form) => form.degree,
);

const pitch = (letter: Letter, accidental: Accidental) =>
  (chromaticNotes.indexOf(letter) +
    (accidental === 'b' ? -1 : accidental === '#' ? 1 : 0) +
    12) %
  12;

/** Stack thirds from the chosen letter so B-flat chords display B-flat, not A-sharp. */
export function chordNoteNames(root: Letter, notes: readonly Note[]): string[] {
  return notes.map((note, index) => {
    const letter = letters[(letters.indexOf(root) + 2 * index) % 7];
    const difference =
      (chromaticNotes.indexOf(note) - chromaticNotes.indexOf(letter) + 12) % 12;
    if (difference <= 2) return letter + '♯'.repeat(difference);
    if (difference >= 10) return letter + '♭'.repeat(12 - difference);
    return note.replace('#', '♯');
  });
}

/** Keep degree-based transposition and prefer the spelling implied by the key. */
export function chordPicker(tonic: NoteInput, mode: ProgressionMode) {
  const tonicLetter = letters.indexOf(tonic[0] as Letter);
  const roots = alterations.flatMap((prefix) =>
    numerals.map((numeral, i) => {
      const degree: Degree = `${prefix}${numeral}`;
      const note = createProgression(tonic, [degree], { mode })[0].root;
      const letter = letters[(tonicLetter + i) % 7];
      const accidental = alterations.find(
        (a) => pitch(letter, a) === chromaticNotes.indexOf(note),
      );
      return { prefix, numeral, note, letter, accidental };
    }),
  );
  return {
    degree({ letter, accidental, quality }: ChordChoice): Degree {
      const matches = roots.filter(
        (root) => root.note === chromaticNotes[pitch(letter, accidental)],
      );
      const root = matches.find((r) => r.letter === letter) ?? matches[0];
      return `${root.prefix}${variants(root.numeral)[quality]}` as Degree;
    },
    choice(degree: Degree): ChordChoice {
      const { numeral, prefix, quality } = forms.find(
        (form) => form.degree === degree,
      )!;
      const root = roots.find(
        (r) => r.prefix === prefix && r.numeral === numeral,
      )!;
      if (root.accidental !== undefined)
        return { letter: root.letter, accidental: root.accidental, quality };
      return {
        letter: root.note[0] as Letter,
        accidental: root.note.endsWith('#') ? '#' : '',
        quality,
      };
    },
  };
}
