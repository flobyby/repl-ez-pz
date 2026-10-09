import { Chord, type Note } from '../../chords/chord.js';

type MajorDegree = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
type UnalteredDegree =
  | MajorDegree
  | Lowercase<MajorDegree>
  | `${Lowercase<MajorDegree>}°`
  | `${MajorDegree}7`
  | `${Lowercase<MajorDegree>}7`
  | `${Lowercase<MajorDegree>}°7`
  | `${Lowercase<MajorDegree>}ø7`
  | `${MajorDegree}maj7`;
/** An optional b/# shifts a scale-degree root down/up one semitone. */
export type Degree = UnalteredDegree | `${'b' | '#'}${UnalteredDegree}`;

export type ProgressionMode =
  'major' | 'minor' | 'harmonicMinor' | 'melodicMinor';
export interface ProgressionOptions {
  /** Root scale; minor is natural, melodicMinor is ascending. Quality follows the degree. */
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

const modeOffsets: Readonly<
  Record<ProgressionMode, Readonly<Record<MajorDegree, number>>>
> = {
  major: degreeOffsets,
  minor: minorDegreeOffsets,
  harmonicMinor: { ...minorDegreeOffsets, VII: 11 },
  melodicMinor: { ...minorDegreeOffsets, VI: 9, VII: 11 },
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
  if (!Object.hasOwn(modeOffsets, mode))
    throw new RangeError(
      'Progression mode must select a supported root scale.',
    );
  const offsets = modeOffsets[mode];

  return degrees.map((degree) => {
    const alteration = degree.startsWith('b')
      ? -1
      : degree.startsWith('#')
        ? 1
        : 0;
    const qualityDegree = alteration === 0 ? degree : degree.slice(1);
    const majorSeventh = qualityDegree.endsWith('maj7');
    const seventh = qualityDegree.endsWith('7');
    const triadDegree = majorSeventh
      ? qualityDegree.slice(0, -4)
      : seventh
        ? qualityDegree.slice(0, -1)
        : qualityDegree;
    const diminished = triadDegree.endsWith('°');
    const halfDiminished = triadDegree.endsWith('ø');
    const majorDegree = (
      diminished || halfDiminished ? triadDegree.slice(0, -1) : triadDegree
    ).toUpperCase() as MajorDegree;
    const root =
      notes[
        (tonicIndex + offsets[majorDegree] + alteration + notes.length) %
          notes.length
      ];
    if (halfDiminished) return Chord.halfDiminished7(root);
    if (diminished)
      return seventh ? Chord.diminished7(root) : Chord.diminished(root);
    if (majorSeventh) return Chord.major7(root);
    if (seventh)
      return triadDegree === majorDegree
        ? Chord.dominant7(root)
        : Chord.minor7(root);
    return triadDegree === majorDegree ? Chord.major(root) : Chord.minor(root);
  });
}
