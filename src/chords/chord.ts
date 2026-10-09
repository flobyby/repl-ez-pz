export type Note =
  'A' | 'A#' | 'B' | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#';

const chromaticNotes: readonly Note[] = [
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
];

/** A chord represented by its root and pitch classes. */
export class Chord {
  private constructor(
    public readonly root: Note,
    public readonly notes: readonly Note[],
  ) {}

  /** Builds a major triad: root, major third, perfect fifth. */
  static major(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 4, 7]);
  }

  /** Builds a minor triad: root, minor third, perfect fifth. */
  static minor(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 3, 7]);
  }

  /** Builds a diminished triad: root, minor third, diminished fifth. */
  static diminished(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 3, 6]);
  }

  /** Builds a major seventh chord: root, major third, perfect fifth, major seventh. */
  static major7(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 11]);
  }

  /** Builds a minor seventh: root, minor third, perfect fifth, minor seventh. */
  static minor7(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 3, 7, 10]);
  }

  /** Builds a dominant seventh: root, major third, perfect fifth, minor seventh. */
  static dominant7(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 4, 7, 10]);
  }

  /** Builds a diminished triad with a minor seventh. */
  static halfDiminished7(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 3, 6, 10]);
  }

  /** Builds a diminished triad with a diminished seventh (nine semitones). */
  static diminished7(root: Note): Chord {
    return Chord.fromIntervals(root, [0, 3, 6, 9]);
  }

  private static fromIntervals(
    root: Note,
    intervals: readonly number[],
  ): Chord {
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
