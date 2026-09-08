import type { Chord } from '../chords/chord.js';

/** Plays one simultaneous chord per cycle, repeating the progression. */
export function toStrudelProgression(
  chords: readonly Chord[],
  octave: number,
): string {
  if (chords.length === 0) return '~';
  return `<${chords.map((chord) => `[${chord.notes.map((note) => `${note.toLowerCase()}${octave}`).join(',')}]`).join(' ')}>`;
}
