import { normalizeNote } from '../../notes/lib/note.js';
import type { Pitch } from '../../voicings/lib/voicing.js';
import type { Chord } from '../../chords/chord.js';
import {
  bass,
  guitar,
  piano,
  type Instrument,
} from '../../instruments/lib/instrument.js';
import { voiceChord, type VoicingSpacing } from '../../voicings/lib/voicing.js';
import { voiceLead } from '../../voice-leading/lib/voice-leading.js';
import { polyphony } from '../../polyphony/lib/polyphony.js';
import { timedStep } from '../../tracks/lib/step.js';
import { beats } from '../../timing/lib/timing.js';

export const projectInstruments = ['piano', 'guitar', 'bass'] as const;
export const maxComposerTracks = 8;
export interface ComposerTrack {
  readonly name: string;
  readonly instrument: Instrument;
  readonly spacing: VoicingSpacing;
  readonly octave: number;
  readonly voicing: 'root' | 'smooth' | 'bass' | 'melody';
  readonly gain: number;
  readonly muted: boolean;
  /** Equal subdivisions of each chord; true retriggers, false rests. */
  readonly rhythm: readonly boolean[];
  /** Equal note/rest slots across the entire section phrase. */
  readonly melody: readonly (Pitch | null)[];
  readonly melodyWeights: readonly number[];
}
export function defaultComposerTrack(): ComposerTrack {
  return {
    name: 'Chords',
    instrument: 'piano',
    spacing: 'closed',
    octave: 4,
    voicing: 'smooth',
    gain: 0.3,
    muted: false,
    rhythm: [true],
    melody: [{ note: 'C', octave: 4 }],
    melodyWeights: [1],
  };
}
export function bassComposerTrack(): ComposerTrack {
  return {
    ...defaultComposerTrack(),
    name: 'Bass',
    instrument: 'bass',
    octave: 2,
    voicing: 'bass',
  };
}
export function melodyComposerTrack(): ComposerTrack {
  return {
    ...defaultComposerTrack(),
    name: 'Melody',
    voicing: 'melody',
    melodyWeights: [1, 1, 1, 1],
    melody: [
      { note: 'C', octave: 4 },
      { note: 'E', octave: 4 },
      { note: 'G', octave: 4 },
      null,
    ],
  };
}
export function parseMelody(value: unknown): readonly (Pitch | null)[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 32)
    throw new RangeError('Melody needs 1–32 note/rest steps.');
  return value.map((step) => {
    if (step === null) return null;
    if (
      typeof step !== 'object' ||
      Array.isArray(step) ||
      typeof step.note !== 'string' ||
      typeof step.octave !== 'number' ||
      !Number.isInteger(step.octave) ||
      step.octave < 2 ||
      step.octave > 6
    )
      throw new RangeError(
        'Melody steps need a valid note and an integer octave from 2 to 6, or null for a rest.',
      );
    return { note: normalizeNote(step.note), octave: step.octave };
  });
}
export function parseComposerTrack(value: unknown): ComposerTrack {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Track must be an object.');
  const data = value as Record<string, unknown>;
  if (
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    data.name.length > 80
  )
    throw new RangeError('Track name must contain 1–80 characters.');
  const instrument = projectInstruments.find(
    (item) => item === data.instrument,
  );
  const spacing = (['closed', 'drop2'] as const).find(
    (item) => item === data.spacing,
  );
  const voicing = (['root', 'smooth', 'bass', 'melody'] as const).find(
    (item) => item === data.voicing,
  );
  if (!instrument || !spacing || !voicing)
    throw new RangeError(
      'Choose a valid track instrument, spacing, and voicing.',
    );
  if (
    typeof data.octave !== 'number' ||
    !Number.isInteger(data.octave) ||
    data.octave < 2 ||
    data.octave > 5
  )
    throw new RangeError('Track octave must be an integer between 2 and 5.');
  if (
    typeof data.gain !== 'number' ||
    !Number.isFinite(data.gain) ||
    data.gain < 0 ||
    data.gain > 1
  )
    throw new RangeError('Track volume must be between 0 and 1.');
  if (typeof data.muted !== 'boolean')
    throw new RangeError('Track muted must be true or false.');
  if (
    !Array.isArray(data.rhythm) ||
    data.rhythm.length < 1 ||
    data.rhythm.length > 16 ||
    data.rhythm.some((step) => typeof step !== 'boolean')
  )
    throw new RangeError('Track rhythm needs 1–16 note/rest steps.');
  const melody = parseMelody(data.melody);
  if (
    !Array.isArray(data.melodyWeights) ||
    data.melodyWeights.length !== melody.length ||
    data.melodyWeights.some(
      (weight) =>
        typeof weight !== 'number' ||
        !Number.isFinite(weight) ||
        weight < 0.25 ||
        weight > 16,
    )
  )
    throw new RangeError(
      'Each melody step needs a length weight between 0.25 and 16.',
    );
  return {
    name: data.name.trim(),
    instrument,
    spacing,
    voicing,
    octave: data.octave,
    gain: data.gain,
    muted: data.muted,
    rhythm: [...data.rhythm],
    melody,
    melodyWeights: [...data.melodyWeights],
  };
}
export function composerTrack(
  track: ComposerTrack,
  chords: readonly Chord[],
  beatsPerChord: number,
  bars: number,
) {
  if (
    track.voicing === 'smooth' &&
    chords.some((chord) => chord.notes.length !== chords[0].notes.length)
  )
    throw new RangeError(
      `${track.name}: smooth voicing needs equal voice counts. Use all triads, all sevenths, or root-position voicing.`,
    );
  const pitches =
    track.voicing === 'melody'
      ? []
      : track.voicing === 'bass'
        ? chords.map((chord) => [{ note: chord.root, octave: track.octave }])
        : track.voicing === 'smooth'
          ? voiceLead(chords, {
              octave: track.octave,
              minPitch: { note: 'C', octave: track.octave - 1 },
              maxPitch: { note: 'B', octave: track.octave + 2 },
              spacing: track.spacing,
              strategy: 'global',
              loop: true,
            })
          : chords.map((chord) =>
              voiceChord(chord, {
                octave: track.octave,
                spacing: track.spacing,
              }),
            );
  const steps =
    track.voicing === 'melody'
      ? track.melody.map((pitch, index) =>
          timedStep(
            polyphony(pitch === null ? [] : [pitch]),
            beats(
              (chords.length * beatsPerChord * track.melodyWeights[index]) /
                track.melodyWeights.reduce((sum, weight) => sum + weight, 0),
            ),
          ),
        )
      : pitches.flatMap((pitches) =>
          track.rhythm.map((hit) =>
            timedStep(
              polyphony(hit ? pitches : []),
              beats(beatsPerChord / track.rhythm.length),
            ),
          ),
        );
  const rest = bars * 4 - chords.length * beatsPerChord;
  if (rest > 0) steps.push(timedStep(polyphony([]), beats(rest)));
  return { bass, guitar, piano }[track.instrument]({
    name: track.name,
    gain: track.gain,
    muted: track.muted,
    steps,
  });
}
/** Emits the same per-track recipe used by preview, with safe generated identifiers. */
export function composerTrackCode(
  track: ComposerTrack,
  index: number,
  beatsPerChord: number,
  rest: number,
): string {
  if (track.voicing === 'melody')
    return `const melody${index}: readonly (Pitch | null)[] = ${JSON.stringify(track.melody)};
const weights${index} = ${JSON.stringify(track.melodyWeights)};
const steps${index} = melody${index}.map((pitch, step) => timedStep(polyphony(pitch === null ? [] : [pitch]), beats(chords.length * ${beatsPerChord} * weights${index}[step] / weights${index}.reduce((sum, weight) => sum + weight, 0))));
${rest > 0 ? `steps${index}.push(timedStep(polyphony([]), beats(${rest})));\n` : ''}const track${index} = ${track.instrument}({ name: ${JSON.stringify(track.name)}, gain: ${track.gain}, muted: ${track.muted}, steps: steps${index} });
`;
  const voicing =
    track.voicing === 'bass'
      ? `chords.map((chord) => [{ note: chord.root, octave: ${track.octave} }])`
      : track.voicing === 'smooth'
        ? `voiceLead(chords, { octave: ${track.octave}, minPitch: { note: 'C', octave: ${track.octave - 1} }, maxPitch: { note: 'B', octave: ${track.octave + 2} }, spacing: ${JSON.stringify(track.spacing)}, strategy: 'global', loop: true })`
        : `chords.map((chord) => voiceChord(chord, { octave: ${track.octave}, spacing: ${JSON.stringify(track.spacing)} }))`;
  return `const pitches${index} = ${voicing};
const rhythm${index}: readonly boolean[] = ${JSON.stringify(track.rhythm)};
const steps${index} = pitches${index}.flatMap((pitches) => rhythm${index}.map((hit) => timedStep(polyphony(hit ? pitches : []), beats(${beatsPerChord} / rhythm${index}.length))));
${rest > 0 ? `steps${index}.push(timedStep(polyphony([]), beats(${rest})));\n` : ''}const track${index} = ${track.instrument}({ name: ${JSON.stringify(track.name)}, gain: ${track.gain}, muted: ${track.muted}, steps: steps${index} });
`;
}
