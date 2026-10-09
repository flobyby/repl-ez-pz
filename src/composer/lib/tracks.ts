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
  readonly voicing: 'root' | 'smooth' | 'bass';
  readonly gain: number;
  readonly muted: boolean;
  /** Equal subdivisions of each chord; true retriggers, false rests. */
  readonly rhythm: readonly boolean[];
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
  const voicing = (['root', 'smooth', 'bass'] as const).find(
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
  return {
    name: data.name.trim(),
    instrument,
    spacing,
    voicing,
    octave: data.octave,
    gain: data.gain,
    muted: data.muted,
    rhythm: [...data.rhythm],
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
    track.voicing === 'bass'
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
            voiceChord(chord, { octave: track.octave, spacing: track.spacing }),
          );
  const steps = pitches.flatMap((pitches) =>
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
