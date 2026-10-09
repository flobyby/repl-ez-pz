/** Canonical pitch classes used by composition and playback. */
export type Note =
  'A' | 'A#' | 'B' | 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#';
export type FlatNote = 'Ab' | 'Bb' | 'Cb' | 'Db' | 'Eb' | 'Fb' | 'Gb';
export type NoteInput = Note | FlatNote;

export const chromaticNotes: readonly Note[] = [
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

const flatAliases: Readonly<Record<FlatNote, Note>> = {
  Ab: 'G#',
  Bb: 'A#',
  Cb: 'B',
  Db: 'C#',
  Eb: 'D#',
  Fb: 'E',
  Gb: 'F#',
};

/** Normalizes a pitch class, without interpreting or adjusting any octave. */
export function normalizeNote(note: NoteInput): Note {
  if (Object.hasOwn(flatAliases, note)) return flatAliases[note as FlatNote];
  if (chromaticNotes.includes(note as Note)) return note as Note;
  throw new RangeError(
    'Note must be a supported canonical or single-flat pitch class.',
  );
}
