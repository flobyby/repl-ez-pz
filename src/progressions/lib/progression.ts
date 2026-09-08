import { Chord, type Note } from '../../chords/chord.js';

type MajorDegree = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
export type Degree = MajorDegree | Lowercase<MajorDegree>;

const degreeOffsets: Readonly<Record<MajorDegree, number>> = {
  I: 0,
  II: 2,
  III: 4,
  IV: 5,
  V: 7,
  VI: 9,
  VII: 11,
};

const notes: readonly Note[] = [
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

/** Resolves major-scale degrees; uppercase selects major, lowercase minor.
 * Notes use the existing sharp-only spelling, including enharmonic equivalents.
 */
export function createProgression(
  tonic: Note,
  degrees: readonly Degree[],
): readonly Chord[] {
  const tonicIndex = notes.indexOf(tonic);

  return degrees.map((degree) => {
    const majorDegree = degree.toUpperCase() as MajorDegree;
    const root =
      notes[(tonicIndex + degreeOffsets[majorDegree]) % notes.length];
    return degree === majorDegree ? Chord.major(root) : Chord.minor(root);
  });
}
