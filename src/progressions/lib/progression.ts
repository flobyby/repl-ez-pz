import { Chord, type Note } from '../../chords/chord.js';

type MajorDegree = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
type UnalteredDegree =
  MajorDegree | Lowercase<MajorDegree> | `${Lowercase<MajorDegree>}°`;
/** An optional b/# shifts a scale-degree root down/up one semitone. */
export type Degree = UnalteredDegree | `${'b' | '#'}${UnalteredDegree}`;

export type ProgressionMode = 'major' | 'minor';
export interface ProgressionOptions {
  /** Root scale; minor means natural minor. Chord quality follows the degree. */
  readonly mode?: ProgressionMode;
}

const degreeOffsets: Readonly<Record<MajorDegree, number>> = {
  I: 0,
  II: 2,
  III: 4,
  IV: 5,
  V: 7,
  VI: 9,
  VII: 11,
};

const minorDegreeOffsets: Readonly<Record<MajorDegree, number>> = {
  I: 0,
  II: 2,
  III: 3,
  IV: 5,
  V: 7,
  VI: 8,
  VII: 10,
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

/** Resolves scale degrees; uppercase selects major, lowercase minor, ° diminished.
 * Notes use the existing sharp-only spelling, including enharmonic equivalents.
 */
export function createProgression(
  tonic: Note,
  degrees: readonly Degree[],
  options: ProgressionOptions = {},
): readonly Chord[] {
  const tonicIndex = notes.indexOf(tonic);
  const { mode = 'major' } = options;
  if (mode !== 'major' && mode !== 'minor')
    throw new RangeError('Progression mode must be major or minor.');
  const offsets = mode === 'minor' ? minorDegreeOffsets : degreeOffsets;

  return degrees.map((degree) => {
    const alteration = degree.startsWith('b')
      ? -1
      : degree.startsWith('#')
        ? 1
        : 0;
    const qualityDegree = alteration === 0 ? degree : degree.slice(1);
    const diminished = qualityDegree.endsWith('°');
    const majorDegree = (
      diminished ? qualityDegree.slice(0, -1) : qualityDegree
    ).toUpperCase() as MajorDegree;
    const root =
      notes[
        (tonicIndex + offsets[majorDegree] + alteration + notes.length) %
          notes.length
      ];
    if (diminished) return Chord.diminished(root);
    return qualityDegree === majorDegree
      ? Chord.major(root)
      : Chord.minor(root);
  });
}
