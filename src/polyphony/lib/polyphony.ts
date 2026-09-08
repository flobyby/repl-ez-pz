import type { Pitch } from '../../voicings/lib/voicing.js';

/** Pitches starting together; an empty group represents a rest. */
export interface Polyphony {
  readonly pitches: readonly Pitch[];
}

/** Copies the voices so subsequent caller edits cannot change the group. */
export function polyphony(pitches: readonly Pitch[]): Polyphony {
  return {
    pitches: pitches.map((pitch) => {
      if (!Number.isSafeInteger(pitch.octave))
        throw new RangeError('Octave must be an integer.');
      return { ...pitch };
    }),
  };
}
