import {
  createTrack,
  validateTrackTiming,
  type Track,
} from '../../tracks/lib/track.js';
import {
  createDrumTrack,
  drumTrackGridSize,
  type DrumTrack,
} from '../../tracks/lib/drum-track.js';
import {
  bars,
  createTiming,
  durationInBeats,
  type Timing,
} from '../../timing/lib/timing.js';

export interface Section {
  readonly name: string;
  /** Length in the parent song's bars, regardless of track meter overrides. */
  readonly bars: number;
  readonly tracks: readonly Track[];
  readonly drums: readonly DrumTrack[];
}

export interface SectionOptions {
  readonly name: string;
  readonly bars: number;
  readonly tracks?: readonly Track[];
  readonly drums?: readonly DrumTrack[];
}

/** Snapshots reusable musical parts without depending on an audio engine. */
export function createSection(options: SectionOptions): Section {
  if (!options.name.trim())
    throw new RangeError('Section name must not be empty.');
  if (!Number.isSafeInteger(options.bars) || options.bars <= 0) {
    throw new RangeError(
      'Section length must be a positive whole number of bars.',
    );
  }
  return {
    name: options.name,
    bars: options.bars,
    tracks: (options.tracks ?? []).map(createTrack),
    drums: (options.drums ?? []).map(createDrumTrack),
  };
}

/** Resolves inherited drum grids and the section boundary against song timing. */
export function sectionDurationInBeats(
  section: Section,
  timing: Timing,
): number {
  const checked = createSection(section);
  createTiming(timing.bpm, timing.timeSignature);
  for (const track of checked.tracks) validateTrackTiming(track, timing);
  for (const track of checked.drums) drumTrackGridSize(track, timing);
  const duration = durationInBeats(bars(checked.bars), timing.timeSignature);
  if (!Number.isFinite(duration))
    throw new RangeError('Section duration is too large.');
  return duration;
}
