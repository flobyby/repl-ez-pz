import { polyphony, type Polyphony } from '../../polyphony/lib/polyphony.js';

/** A repeating musical part, independent of its playback instrument. */
export interface Track {
  readonly name: string;
  readonly steps: readonly Polyphony[];
  readonly gain: number;
  readonly muted: boolean;
}

export interface TrackOptions {
  readonly name: string;
  /** One group per cycle. Empty groups and empty tracks are silent. */
  readonly steps: readonly Polyphony[];
  /** Linear volume between 0 and 1. Defaults to 1. */
  readonly gain?: number;
  readonly muted?: boolean;
}

/** Snapshots the steps so editing the source does not change the track. */
export function createTrack(options: TrackOptions): Track {
  const { name, steps, gain = 1, muted = false } = options;
  if (name.trim().length === 0)
    throw new RangeError('Track name must not be empty.');
  if (!Number.isFinite(gain) || gain < 0 || gain > 1) {
    throw new RangeError('Track gain must be between 0 and 1.');
  }
  return {
    name,
    steps: steps.map((step) => polyphony(step.pitches)),
    gain,
    muted,
  };
}
