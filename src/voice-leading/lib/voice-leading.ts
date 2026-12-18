import type { Chord } from '../../chords/chord.js';
import {
  pitchHeight,
  voiceChord,
  type Pitch,
  type VoicingSpacing,
} from '../../voicings/lib/voicing.js';

export interface VoiceLeadingOptions {
  /** Inclusive lower bound. Defaults to C3. */
  readonly minPitch?: Pitch;
  /** Inclusive upper bound. Defaults to B5. */
  readonly maxPitch?: Pitch;
  /** Preferred root octave for the first chord. Defaults to 4. */
  readonly octave?: number;
  /** Defaults to greedy. Global minimizes total movement after anchoring the first chord. */
  readonly strategy?: 'greedy' | 'global';
  /** Include last-to-first movement in global optimization. Defaults to false. */
  readonly loop?: boolean;
  /** Allow voices to enter or leave when chord sizes differ. */
  readonly allowMixedSizes?: boolean;
  /** Candidate spacing. Defaults to closed; drop2 lowers the second-highest voice. */
  readonly spacing?: VoicingSpacing;
}

function movement(left: readonly Pitch[], right: readonly Pitch[]): number {
  if (left.length === right.length)
    return left.reduce(
      (total, pitch, index) =>
        total + Math.abs(pitchHeight(pitch) - pitchHeight(right[index])),
      0,
    );
  // Match each voice in the smaller chord in order, skipping extra voices.
  const [small, large] =
    left.length < right.length ? [left, right] : [right, left];
  const costs: number[] = [0, ...small.map(() => Infinity)];
  for (const pitch of large) {
    for (let i = small.length; i > 0; i--) {
      const travel = Math.abs(pitchHeight(small[i - 1]) - pitchHeight(pitch));
      costs[i] = Math.min(costs[i], costs[i - 1] + travel);
    }
  }
  return costs[small.length];
}

/** Minimizes ascending-voice movement using the selected spacing within a register. */
export function voiceLead(
  chords: readonly Chord[],
  options: VoiceLeadingOptions = {},
): readonly (readonly Pitch[])[] {
  const {
    minPitch = { note: 'C', octave: 3 },
    maxPitch = { note: 'B', octave: 5 },
    octave = 4,
    strategy = 'greedy',
    loop = false,
    spacing = 'closed',
  } = options;
  if (spacing !== 'closed' && spacing !== 'drop2')
    throw new RangeError('Voicing spacing must be closed or drop2.');
  if (strategy !== 'greedy' && strategy !== 'global')
    throw new RangeError('Voice-leading strategy must be greedy or global.');
  if (loop && strategy !== 'global')
    throw new RangeError('Loop optimization requires the global strategy.');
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
  if (
    !options.allowMixedSizes &&
    chords.some((chord) => chord.notes.length !== chords[0].notes.length)
  )
    throw new RangeError(
      'Voice leading requires the same voice count throughout.',
    );

  const candidates = chords.map((chord) => {
    const choices: (readonly Pitch[])[] = [];
    for (
      let rootOctave = minPitch.octave - 1;
      rootOctave <= maxPitch.octave;
      rootOctave++
    ) {
      for (let inversion = 0; inversion < chord.notes.length; inversion++) {
        const candidate = voiceChord(chord, {
          octave: rootOctave,
          inversion,
          spacing,
        });
        if (
          candidate.some(
            (pitch) => pitchHeight(pitch) < lower || pitchHeight(pitch) > upper,
          )
        )
          continue;
        choices.push(candidate);
      }
    }
    if (choices.length === 0)
      throw new RangeError('No voicing fits the requested pitch range.');
    return choices;
  });
  if (chords.length === 0) return [];

  // Anchor the first chord identically for either strategy.
  const preferred = voiceChord(chords[0], { octave, spacing });
  const first = candidates[0].reduce((best, candidate) =>
    movement(preferred, candidate) < movement(preferred, best)
      ? candidate
      : best,
  );
  if (strategy === 'greedy') {
    const result: (readonly Pitch[])[] = [first];
    for (const choices of candidates.slice(1)) {
      const previous = result[result.length - 1];
      result.push(
        choices.reduce((best, candidate) =>
          movement(previous, candidate) < movement(previous, best)
            ? candidate
            : best,
        ),
      );
    }
    return result;
  }

  // Dynamic programming stores the best predecessor for each voicing.
  const layers: (readonly (readonly Pitch[])[])[] = [
    [first],
    ...candidates.slice(1),
  ];
  const predecessors: number[][] = [[0]];
  let costs = [0];
  for (let index = 1; index < layers.length; index++) {
    const priorCosts = costs;
    const parents: number[] = [];
    costs = layers[index].map((candidate) => {
      let bestCost = Infinity;
      let parent = 0;
      layers[index - 1].forEach((previous, previousIndex) => {
        const cost = priorCosts[previousIndex] + movement(previous, candidate);
        if (cost < bestCost) {
          bestCost = cost;
          parent = previousIndex;
        }
      });
      parents.push(parent);
      return bestCost;
    });
    predecessors.push(parents);
  }
  const last = layers[layers.length - 1];
  const finalCosts = costs.map(
    (cost, index) => cost + (loop ? movement(last[index], first) : 0),
  );
  let choice = finalCosts.indexOf(Math.min(...finalCosts));
  const result: (readonly Pitch[])[] = [];
  for (let index = layers.length - 1; index >= 0; index--) {
    result.push(layers[index][choice]);
    choice = predecessors[index][choice];
  }
  result.reverse();
  return result;
}
