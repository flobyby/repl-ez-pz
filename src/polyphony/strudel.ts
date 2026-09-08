import type { Polyphony } from './lib/polyphony.js';

/** Comma-separated voices sound simultaneously in Strudel mini-notation. */
export function toStrudelPolyphony(group: Polyphony): string {
  if (group.pitches.length === 0) return '~';
  return `[${group.pitches.map(({ note, octave }) => `${note.toLowerCase()}${octave}`).join(',')}]`;
}

/** Plays one group per cycle, repeating the sequence. */
export function toStrudelPolyphonySequence(
  groups: readonly Polyphony[],
): string {
  if (groups.length === 0) return '~';
  return `<${groups.map(toStrudelPolyphony).join(' ')}>`;
}
