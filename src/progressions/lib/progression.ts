import { Chord } from '../../chords/chord.js';
import {
  chromaticNotes as notes,
  normalizeNote,
  type NoteInput,
} from '../../notes/lib/note.js';

type MajorDegree = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
type UnalteredDegree =
  | MajorDegree
  | Lowercase<MajorDegree>
  | `${Lowercase<MajorDegree>}°`
  | `${MajorDegree}7`
  | `${Lowercase<MajorDegree>}7`
  | `${Lowercase<MajorDegree>}°7`
  | `${Lowercase<MajorDegree>}ø7`
  | `${MajorDegree}maj7`
  | `${MajorDegree}9`
  | `${Lowercase<MajorDegree>}9`
  | `${MajorDegree}maj9`;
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

/** Resolves scale degrees; uppercase selects major, lowercase minor, ° diminished.
 * Notes use the existing sharp-only spelling, including enharmonic equivalents.
 */
export function createProgression(
  tonic: NoteInput,
  degrees: readonly Degree[],
  options: ProgressionOptions = {},
): readonly Chord[] {
  const tonicIndex = notes.indexOf(normalizeNote(tonic));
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
    const majorExtension =
      qualityDegree.endsWith('maj7') || qualityDegree.endsWith('maj9');
    const ninth = qualityDegree.endsWith('9');
    const seventh = qualityDegree.endsWith('7');
    const triadDegree = majorExtension
      ? qualityDegree.slice(0, -4)
      : seventh || ninth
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
    if (majorExtension) return ninth ? Chord.major9(root) : Chord.major7(root);
    if (ninth)
      return triadDegree === majorDegree
        ? Chord.dominant9(root)
        : Chord.minor9(root);
    if (seventh)
      return triadDegree === majorDegree
        ? Chord.dominant7(root)
        : Chord.minor7(root);
    return triadDegree === majorDegree ? Chord.major(root) : Chord.minor(root);
  });
}
