import { Chord } from './chord.js';
import { toStrudelChord } from './strudel.js';

/** Builds the C major, G minor, G minor, A major seventh demo progression. */
export function createChordDemoProgression(): string {
  return [
    toStrudelChord(Chord.major('C'), 4),
    toStrudelChord(Chord.minor('G'), 3),
    toStrudelChord(Chord.minor('G'), 3),
    toStrudelChord(Chord.major7('A'), 3),
  ].join(' ');
}
