import { polyphony } from '../../polyphony/lib/polyphony.js';
import { timedStep, type TrackStep } from './step.js';
import type { Instrument } from '../../instruments/lib/instrument.js';
import { strum, strumPitches, type Strum } from '../../strumming/lib/strum.js';
import {
  durationInBeats,
  bars,
  type Timing,
  timeSignature,
  type Duration,
  type TimeSignature,
} from '../../timing/lib/timing.js';

/** A repeating musical part, independent of its playback instrument. */
export interface Track {
  readonly strum?: Strum;
  readonly instrument?: Instrument;
  readonly name: string;
  readonly steps: readonly TrackStep[];
  readonly gain: number;
  readonly muted: boolean;
  readonly timeSignature?: TimeSignature;
  readonly stepDuration?: Duration;
}

/** Validate inherited timing before any audio initialization. */
export function validateTrackTiming(track: Track, timing: Timing): void {
  trackStepDurationsInBeats(track, timing);
}

/** Resolve step overrides, then track defaults, against the applicable meter. */
export function trackStepDurationsInBeats(
  track: Track,
  timing: Timing,
): readonly number[] {
  const meter = track.timeSignature ?? timing.timeSignature;
  let total = 0;
  return track.steps.map((step) => {
    const length = durationInBeats(
      step.duration ?? track.stepDuration ?? bars(1),
      meter,
    );
    total += length;
    if (!Number.isFinite(total))
      throw new RangeError('Track duration is too large.');
    if (track.strum) strumPitches(step, track.strum, length, meter);
    return length;
  });
}

/** Total loop length, including rests. An empty track has zero duration. */
export function trackDurationInBeats(track: Track, timing: Timing): number {
  return trackStepDurationsInBeats(track, timing).reduce(
    (total, length) => total + length,
    0,
  );
}

export interface TrackOptions {
  /** Delays chord voices in timed playback; every strum must fit its step. */
  readonly strum?: Strum;
  readonly instrument?: Instrument;
  readonly name: string;
  /** Polyphony groups, optionally with individual durations for timed playback. */
  readonly steps: readonly TrackStep[];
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
    ...(options.strum
      ? { strum: strum(options.strum.spacing, options.strum.direction) }
      : {}),
    ...(options.instrument ? { instrument: options.instrument } : {}),
    name,
    steps: steps.map((step) =>
      step.duration ? timedStep(step, step.duration) : polyphony(step.pitches),
    ),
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
