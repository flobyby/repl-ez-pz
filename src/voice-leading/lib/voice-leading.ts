import type { Chord } from '../../chords/chord.js';
import {
  pitchHeight,
  voiceChord,
  type Pitch,
} from '../../voicings/lib/voicing.js';

export interface VoiceLeadingOptions {
  /** Inclusive lower bound. Defaults to C3. */
  readonly minPitch?: Pitch;
  /** Inclusive upper bound. Defaults to B5. */
  readonly maxPitch?: Pitch;
  /** Preferred root octave for the first chord. Defaults to 4. */
  readonly octave?: number;
}

const movement = (left: readonly Pitch[], right: readonly Pitch[]): number =>
  left.reduce(
    (total, pitch, index) =>
      total + Math.abs(pitchHeight(pitch) - pitchHeight(right[index])),
    0,
  );

/** Greedily minimizes movement of ascending voices using closed inversions. */
export function voiceLead(
  chords: readonly Chord[],
  options: VoiceLeadingOptions = {},
): readonly (readonly Pitch[])[] {
  const {
    minPitch = { note: 'C', octave: 3 },
    maxPitch = { note: 'B', octave: 5 },
    octave = 4,
  } = options;
  for (const value of [minPitch.octave, maxPitch.octave, octave]) {
    if (!Number.isSafeInteger(value))
      throw new RangeError('Pitch octaves must be safe integers.');
  }
  const lower = pitchHeight(minPitch);
  const upper = pitchHeight(maxPitch);
  if (![lower, upper, octave * 12].every(Number.isSafeInteger))
    throw new RangeError('Pitch heights must be safe integers.');
  // Bound enumeration to a practical register, without imposing MIDI limits.
  if (lower > upper || maxPitch.octave - minPitch.octave > 10)
    throw new RangeError(
      'Pitch range must be ordered and span at most 10 octaves.',
    );
  if (chords.some((chord) => chord.notes.length !== chords[0].notes.length))
    throw new RangeError(
      'Voice leading requires the same voice count throughout.',
    );

  const result: (readonly Pitch[])[] = [];
  for (const chord of chords) {
    const previous = result.at(-1) ?? voiceChord(chord, { octave });
    let best: readonly Pitch[] | undefined;
    let bestCost = Infinity;
    for (
      let rootOctave = minPitch.octave - 1;
      rootOctave <= maxPitch.octave;
      rootOctave++
    ) {
      for (let inversion = 0; inversion < chord.notes.length; inversion++) {
        const candidate = voiceChord(chord, { octave: rootOctave, inversion });
        if (
          candidate.some(
            (pitch) => pitchHeight(pitch) < lower || pitchHeight(pitch) > upper,
          )
        )
          continue;
        const cost = movement(previous, candidate);
        // Enumeration resolves ties by root octave, then inversion.
        if (cost < bestCost) {
          best = candidate;
          bestCost = cost;
        }
      }
    }
    if (best === undefined)
      throw new RangeError('No closed voicing fits the requested pitch range.');
    result.push(best);
  }
  return result;
}
