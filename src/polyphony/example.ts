import { polyphony } from './lib/polyphony.js';

/** A single note, a triad, a doubled-root chord, and a rest. */
export const examplePolyphony = [
  polyphony([{ note: 'C', octave: 4 }]),
  polyphony([
    { note: 'C', octave: 4 },
    { note: 'E', octave: 4 },
    { note: 'G', octave: 4 },
  ]),
  polyphony([
    { note: 'C', octave: 3 },
    { note: 'E', octave: 4 },
    { note: 'G', octave: 4 },
    { note: 'C', octave: 5 },
  ]),
  polyphony([]),
];
