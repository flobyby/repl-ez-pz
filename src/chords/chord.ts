export type Note =
  | 'A'
  | 'A#'
  | 'B'
  | 'C'
  | 'C#'
  | 'D'
  | 'D#'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'G#';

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

/** A triad represented by its root and the notes it contains. */
export class Chord {
  private constructor(
    public readonly root: Note,
    public readonly notes: readonly Note[],
  ) {}

  /** Builds a major triad: root, major third, perfect fifth. */
  static major(root: Note): Chord {
    const rootIndex = chromaticNotes.indexOf(root);

    return new Chord(root, [
      root,
      chromaticNotes[(rootIndex + 4) % chromaticNotes.length],
      chromaticNotes[(rootIndex + 7) % chromaticNotes.length],
    ]);
  }
}
