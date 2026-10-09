import { DrumKit } from '../../drums/lib/kits.js';
import type { DrumVoice } from '../../drums/lib/loops.js';
import {
  beatsPerBar,
  timeSignature,
  type TimeSignature,
  type Timing,
} from '../../timing/lib/timing.js';

export interface DrumTrack {
  /** Whole bars in the repeating phrase. Defaults to one when omitted. */
  readonly bars?: number;
  readonly name: string;
  readonly hits: Readonly<Record<DrumVoice, readonly number[]>>;
  /** Grid subdivisions per quarter-note beat. */
  readonly subdivisions: number;
  readonly kit: DrumKit;
  readonly timeSignature?: TimeSignature;
  readonly gain: number;
  readonly muted: boolean;
}

export interface DrumTrackOptions {
  readonly bars?: number;
  readonly name: string;
  readonly hits: Readonly<Record<DrumVoice, readonly number[]>>;
  readonly subdivisions: number;
  readonly kit?: DrumKit;
  readonly timeSignature?: TimeSignature;
  readonly gain?: number;
  readonly muted?: boolean;
}

export function createDrumTrack(options: DrumTrackOptions): DrumTrack {
  const {
    name,
    subdivisions,
    gain = 0.65,
    muted = false,
    kit = DrumKit.Default,
    bars = 1,
  } = options;
  if (!Number.isSafeInteger(bars) || bars <= 0)
    throw new RangeError('Drum phrase bars must be a positive safe integer.');
  if (!name.trim()) throw new RangeError('Track name must not be empty.');
  if (!Number.isSafeInteger(subdivisions) || subdivisions <= 0)
    throw new RangeError('Subdivisions must be a positive integer.');
  if (!Number.isFinite(gain) || gain < 0 || gain > 1)
    throw new RangeError('Track gain must be between 0 and 1.');
  const copy = (voice: DrumVoice) => {
    const hits = options.hits[voice];
    if (
      hits.some((hit) => !Number.isSafeInteger(hit) || hit < 0) ||
      new Set(hits).size !== hits.length
    )
      throw new RangeError(
        'Drum hits must be unique nonnegative integer grid positions.',
      );
    return [...hits];
  };
  const meter = options.timeSignature;
  return {
    bars,
    name,
    subdivisions,
    gain,
    muted,
    kit,
    hits: {
      kick: copy('kick'),
      snare: copy('snare'),
      hiHat: copy('hiHat'),
      rimshot: copy('rimshot'),
    },
    ...(meter
      ? { timeSignature: timeSignature(meter.beatsPerBar, meter.beatUnit) }
      : {}),
  };
}

/** Resolve inherited meter before validating the entire repeating phrase grid. */
export function drumTrackGridSize(track: DrumTrack, timing: Timing): number {
  const barSize =
    beatsPerBar(track.timeSignature ?? timing.timeSignature) *
    track.subdivisions;
  if (!Number.isSafeInteger(barSize))
    throw new RangeError('The drum grid must divide the bar exactly.');
  const bars = track.bars ?? 1;
  if (!Number.isSafeInteger(bars) || bars <= 0)
    throw new RangeError('Drum phrase bars must be a positive safe integer.');
  const size = barSize * bars;
  if (!Number.isSafeInteger(size))
    throw new RangeError('Drum phrase grid is too large.');
  if (Object.values(track.hits).some((hits) => hits.some((hit) => hit >= size)))
    throw new RangeError('Drum hit lies outside the track phrase.');
  return size;
}

/** Total phrase length in quarter-note beats, including silent bars. */
export function drumTrackDurationInBeats(
  track: DrumTrack,
  timing: Timing,
): number {
  return drumTrackGridSize(track, timing) / track.subdivisions;
}
