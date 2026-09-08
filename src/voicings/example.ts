import { Chord } from '../chords/chord.js';
import { voiceChord } from './lib/voicing.js';

const chord = Chord.major('C');

/** Root position, first inversion, second inversion, then open spacing. */
export const exampleVoicings = [
  voiceChord(chord),
  voiceChord(chord, { inversion: 1 }),
  voiceChord(chord, { octave: 3, inversion: 2 }),
  voiceChord(chord, { octave: 3, octaveOffsets: [0, 1, 0] }),
];
