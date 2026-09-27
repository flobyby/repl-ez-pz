import { polyphony, type Polyphony } from '../../polyphony/lib/polyphony.js';
import type { Instrument } from '../../instruments/lib/instrument.js';
import {
  durationInBeats,
  timeSignature,
  type Duration,
  type TimeSignature,
} from '../../timing/lib/timing.js';

/** A repeating musical part, independent of its playback instrument. */
export interface Track {
  readonly instrument?: Instrument;
  readonly name: string;
  readonly steps: readonly Polyphony[];
  readonly gain: number;
  readonly muted: boolean;
  readonly timeSignature?: TimeSignature;
  readonly stepDuration?: Duration;
}

export interface TrackOptions {
  readonly instrument?: Instrument;
  readonly name: string;
  /** One group per cycle. Empty groups and empty tracks are silent. */
  readonly steps: readonly Polyphony[];
  /** Linear volume between 0 and 1. Defaults to 1. */
  readonly gain?: number;
  readonly muted?: boolean;
  /** Inherits the ensemble's meter when omitted. */
  readonly timeSignature?: TimeSignature;
  /** Defaults to one bar per step in timed playback. */
  readonly stepDuration?: Duration;
}

/** Snapshots the steps so editing the source does not change the track. */
export function createTrack(options: TrackOptions): Track {
  const { name, steps, gain = 1, muted = false } = options;
  if (name.trim().length === 0)
    throw new RangeError('Track name must not be empty.');
  if (!Number.isFinite(gain) || gain < 0 || gain > 1) {
    throw new RangeError('Track gain must be between 0 and 1.');
  }
  const meter = options.timeSignature;
  if (options.stepDuration)
    durationInBeats(options.stepDuration, meter ?? timeSignature(4));
  return {
    ...(options.instrument ? { instrument: options.instrument } : {}),
    name,
    steps: steps.map((step) => polyphony(step.pitches)),
    gain,
    muted,
    ...(meter
      ? { timeSignature: timeSignature(meter.beatsPerBar, meter.beatUnit) }
      : {}),
    ...(options.stepDuration
      ? { stepDuration: { ...options.stepDuration } }
      : {}),
  };
}
