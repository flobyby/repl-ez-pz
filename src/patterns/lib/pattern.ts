import type { Note } from '../../chords/chord.js';
import { polyphony } from '../../polyphony/lib/polyphony.js';
import { pitchHeight } from '../../voicings/lib/voicing.js';
import { timedStep, type TrackStep } from '../../tracks/lib/step.js';
import {
  bars,
  durationInBeats,
  timeSignature,
  type Duration,
} from '../../timing/lib/timing.js';

/** A reusable pitched phrase; sound and inherited timing belong to its track. */
export interface Pattern {
  readonly steps: readonly TrackStep[];
}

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

/** Copies pitches and duration overrides, including silent steps. */
export function createPattern(steps: readonly TrackStep[]): Pattern {
  return {
    steps: steps.map((step) =>
      step.duration ? timedStep(step, step.duration) : polyphony(step.pitches),
    ),
  };
}

/** Reverses the step sequence; durations stay attached to their notes or rests. */
export function reversePattern(pattern: Pattern): Pattern {
  return createPattern([...pattern.steps].reverse());
}

/** Scales rhythm, resolving inherited steps against a supplied default (one bar). */
export function stretchPattern(
  pattern: Pattern,
  factor: number,
  defaultDuration: Duration = bars(1),
): Pattern {
  if (!Number.isFinite(factor) || factor <= 0)
    throw new RangeError('Rhythm stretch factor must be finite and positive.');
  if (!Number.isFinite(durationInBeats(defaultDuration, timeSignature(4))))
    throw new RangeError('Default step duration is too large.');
  return createPattern(
    pattern.steps.map((step) => {
      const duration = step.duration ?? defaultDuration;
      return timedStep(step, { ...duration, value: duration.value * factor });
    }),
  );
}

/** Expands whole-phrase repetitions into independent steps. */
export function repeatPattern(pattern: Pattern, count: number): Pattern {
  if (!Number.isSafeInteger(count) || count <= 0)
    throw new RangeError(
      'Pattern repeat count must be a positive safe integer.',
    );
  if (pattern.steps.length === 0) return createPattern([]);
  if (pattern.steps.length * count > 0xffffffff)
    throw new RangeError('Repeated pattern contains too many steps.');
  const steps: TrackStep[] = [];
  for (let index = 0; index < count; index++)
    for (const step of createPattern(pattern.steps).steps) steps.push(step);
  return { steps };
}

/** Shifts every voice by integer semitones, preserving durations and rests. */
export function transposePattern(pattern: Pattern, semitones: number): Pattern {
  if (!Number.isSafeInteger(semitones))
    throw new RangeError(
      'Transposition must be a safe integer number of semitones.',
    );
  const snapshot = createPattern(pattern.steps);
  return createPattern(
    snapshot.steps.map((step) => ({
      ...step,
      pitches: step.pitches.map((pitch) => {
        const height = pitchHeight(pitch) + semitones;
        if (
          !Number.isSafeInteger(pitchHeight(pitch)) ||
          !Number.isSafeInteger(height)
        )
          throw new RangeError(
            'Transposed pitch height must be a safe integer.',
          );
        return {
          note: notes[((height % 12) + 12) % 12],
          octave: Math.floor(height / 12),
        };
      }),
    })),
  );
}
