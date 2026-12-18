import { trackBeats, type phraseTiming } from './chord-timing.js';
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
  readonly melodyTiming?: 'beats';
  readonly melodyWeights: readonly number[];
  /** Join this slot to the preceding identical pitch without another attack. */
  readonly melodyTies: readonly boolean[];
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
    melodyTies: [false],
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
    melodyTies: [false, false, false, false],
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
  if (data.melodyTiming !== undefined && data.melodyTiming !== 'beats')
    throw new RangeError('Unknown melody timing.');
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
  if (
    !Array.isArray(data.melodyTies) ||
    data.melodyTies.length !== melody.length ||
    data.melodyTies.some((tie) => typeof tie !== 'boolean')
  )
    throw new RangeError('Each melody step needs a true/false tie flag.');
  data.melodyTies.forEach((tie, index) => {
    const pitch = melody[index];
    const previous = melody[index - 1];
    if (
      tie &&
      (index === 0 ||
        pitch === null ||
        !previous ||
        pitch.note !== previous.note ||
        pitch.octave !== previous.octave)
    )
      throw new RangeError(
        'A melody tie must follow the same note and octave, without a rest.',
      );
  });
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
    ...(data.melodyTiming === 'beats'
      ? { melodyTiming: 'beats' as const }
      : {}),
    melodyWeights: [...data.melodyWeights],
    melodyTies: [...data.melodyTies],
  };
}
/** Merge validated tie chains into one note event, preserving total length. */
export function melodySegments(
  track: ComposerTrack,
): { pitch: Pitch | null; weight: number }[] {
  const segments: { pitch: Pitch | null; weight: number }[] = [];
  track.melody.forEach((pitch, index) => {
    if (track.melodyTies[index])
      segments[segments.length - 1].weight += track.melodyWeights[index];
    else segments.push({ pitch, weight: track.melodyWeights[index] });
  });
  return segments;
}
export function composerTrack(
  track: ComposerTrack,
  chords: readonly Chord[],
  { lengths, total, bars, chordIndices }: ReturnType<typeof phraseTiming>,
) {
  const duration = trackBeats(track, total);
  const rest = bars * 4 - duration;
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
              allowMixedSizes: true,
            })
          : chords.map((chord) =>
              voiceChord(chord, {
                octave: track.octave,
                spacing: track.spacing,
              }),
            );
  const steps =
    track.voicing === 'melody'
      ? melodySegments(track).map(({ pitch, weight }) =>
          timedStep(
            polyphony(pitch === null ? [] : [pitch]),
            beats(
              (duration * weight) /
                track.melodyWeights.reduce((sum, weight) => sum + weight, 0),
            ),
          ),
        )
      : chordIndices.flatMap((index, slot) =>
          track.rhythm.map((hit) =>
            timedStep(
              polyphony(hit && index !== null ? pitches[index] : []),
              beats(lengths[slot] / track.rhythm.length),
            ),
          ),
        );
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
  phrase: number,
  bars: number,
): string {
  const total = trackBeats(track, phrase);
  const rest = bars * 4 - total;
  if (track.voicing === 'melody')
    return `const melody${index}: readonly (Pitch | null)[] = ${JSON.stringify(track.melody)};
const weights${index} = ${JSON.stringify(track.melodyWeights)};
const ties${index} = ${JSON.stringify(track.melodyTies)};
const segments${index}: { pitch: Pitch | null; weight: number }[] = [];
melody${index}.forEach((pitch, step) => {
  if (ties${index}[step]) segments${index}[segments${index}.length - 1].weight += weights${index}[step];
  else segments${index}.push({ pitch, weight: weights${index}[step] });
});
const steps${index} = segments${index}.map(({ pitch, weight }) => timedStep(polyphony(pitch === null ? [] : [pitch]), beats(${total} * weight / weights${index}.reduce((sum, weight) => sum + weight, 0))));
${rest > 0 ? `steps${index}.push(timedStep(polyphony([]), beats(${rest})));\n` : ''}const track${index} = ${track.instrument}({ name: ${JSON.stringify(track.name)}, gain: ${track.gain}, muted: ${track.muted}, steps: steps${index} });
`;
  const voicing =
    track.voicing === 'bass'
      ? `chords.map((chord) => [{ note: chord.root, octave: ${track.octave} }])`
      : track.voicing === 'smooth'
        ? `voiceLead(chords, { octave: ${track.octave}, minPitch: { note: 'C', octave: ${track.octave - 1} }, maxPitch: { note: 'B', octave: ${track.octave + 2} }, spacing: ${JSON.stringify(track.spacing)}, strategy: 'global', loop: true, allowMixedSizes: true })`
        : `chords.map((chord) => voiceChord(chord, { octave: ${track.octave}, spacing: ${JSON.stringify(track.spacing)} }))`;
  return `const pitches${index} = ${voicing};
const rhythm${index}: readonly boolean[] = ${JSON.stringify(track.rhythm)};
const steps${index} = chordIndices.flatMap((chordIndex, slot) => rhythm${index}.map((hit) => timedStep(polyphony(hit && chordIndex !== null ? pitches${index}[chordIndex] : []), beats(chordBeats[slot] / rhythm${index}.length))));
${rest > 0 ? `steps${index}.push(timedStep(polyphony([]), beats(${rest})));\n` : ''}const track${index} = ${track.instrument}({ name: ${JSON.stringify(track.name)}, gain: ${track.gain}, muted: ${track.muted}, steps: steps${index} });
`;
}
