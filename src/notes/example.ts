import { createProgression } from '../progressions/lib/progression.js';
import { normalizeNote } from './lib/note.js';

/** Cm7–F7–Bbmaj7–Bbmaj7, represented with canonical sharp pitch classes. */
export const exampleFlatKey = createProgression('Bb', [
  'ii7',
  'V7',
  'Imaj7',
  'Imaj7',
]);
export const exampleFlatPitch = { note: normalizeNote('Eb'), octave: 4 };
