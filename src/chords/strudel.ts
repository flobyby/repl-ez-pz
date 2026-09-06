import type { Chord } from './chord.js';

/** Converts a chord to a Strudel polyphonic-note group at the given octave. */
export function toStrudelChord(chord: Chord, octave: number): string {
  const notes = chord.notes
    .map((note) => `${note.toLowerCase()}${octave}`)
    .join(' ');

  return `<${notes}>`;
}
