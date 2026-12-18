import {
  createProgression,
  type Degree,
  type ProgressionMode,
} from './lib/progression.js';

export const exampleDegrees = [
  'I',
  'V',
  'IV',
  'vi',
] as const satisfies readonly Degree[];

/** C major, G major, F major, A minor. Change the tonic to transpose. */
export const exampleProgression = createProgression('C', exampleDegrees);

/** A natural minor: Am, Dm, B diminished, E major, resolving to Am. */
export const exampleMinorProgression = createProgression(
  'A',
  ['i', 'iv', 'ii°', 'V', 'i'],
  { mode: 'minor' },
);

/** Dm7–G7–Cmaj7–Cmaj7, all with four voices. */
export const exampleSeventhProgression = createProgression('C', [
  'ii7',
  'V7',
  'Imaj7',
  'Imaj7',
]);

/** B half-diminished, E dominant seventh, A minor seventh, G# diminished seventh. */
export const exampleDiminishedSevenths = createProgression(
  'A',
  ['iiø7', 'V7', 'i7', 'vii°7'],
  { mode: 'harmonicMinor' },
);

/** C, A# (B-flat), G# (A-flat), F: borrowed major chords in C. */
export const exampleAlteredProgression = createProgression('C', [
  'I',
  'bVII',
  'bVI',
  'IV',
]);

/** The same explicit chord qualities over three minor root scales. */
export const exampleMinorModes = (
  [
    'minor',
    'harmonicMinor',
    'melodicMinor',
  ] as const satisfies readonly ProgressionMode[]
).map((mode) => ({
  mode,
  chords: createProgression('A', ['i', 'VI', 'vii°', 'i'], { mode }),
}));

/** D minor ninth, G dominant ninth, C major ninth. */
export const exampleNinthProgression = createProgression('C', [
  'ii9',
  'V9',
  'Imaj9',
]);
