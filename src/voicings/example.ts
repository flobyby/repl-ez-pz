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

/** The second-highest voice drops below the other voices. */
export const exampleDrop2Voicings = [
  voiceChord(chord, { spacing: 'drop2' }),
  voiceChord(chord, { spacing: 'drop2', inversion: 1 }),
  voiceChord(Chord.major7('C'), { spacing: 'drop2' }),
];
