import {
  chromaticNotes,
  normalizeNote,
  type Note,
  type NoteInput,
} from '../notes/lib/note.js';
export type { Note } from '../notes/lib/note.js';

/** A chord represented by its root and pitch classes. */
export class Chord {
  private constructor(
    public readonly root: Note,
    public readonly notes: readonly Note[],
  ) {}

  /** Builds a major triad: root, major third, perfect fifth. */
  static major(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 4, 7]);
  }

  /** Builds a minor triad: root, minor third, perfect fifth. */
  static minor(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 7]);
  }

  /** Builds a diminished triad: root, minor third, diminished fifth. */
  static diminished(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 6]);
  }

  /** Builds a major seventh chord: root, major third, perfect fifth, major seventh. */
  static major7(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 11]);
  }

  /** Builds a minor seventh: root, minor third, perfect fifth, minor seventh. */
  static minor7(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 7, 10]);
  }

  /** Builds a dominant seventh: root, major third, perfect fifth, minor seventh. */
  static dominant7(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 10]);
  }

  static major9(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 11, 14]);
  }

  static minor9(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 7, 10, 14]);
  }

  static dominant9(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 10, 14]);
  }

  /** Builds a diminished triad with a minor seventh. */
  static halfDiminished7(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 6, 10]);
  }

  /** Builds a diminished triad with a diminished seventh (nine semitones). */
  static diminished7(root: NoteInput): Chord {
    return Chord.fromIntervals(root, [0, 3, 6, 9]);
  }

  private static fromIntervals(
    input: NoteInput,
    intervals: readonly number[],
  ): Chord {
    const root = normalizeNote(input);
    const rootIndex = chromaticNotes.indexOf(root);

    return new Chord(
      root,
      intervals.map(
        (interval) =>
          chromaticNotes[(rootIndex + interval) % chromaticNotes.length],
      ),
    );
  }
}
