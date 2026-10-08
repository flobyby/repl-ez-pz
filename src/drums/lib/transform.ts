import {
  createDrumTrack,
  drumTrackGridSize,
  type DrumTrack,
} from '../../tracks/lib/drum-track.js';
import { createTiming, type Timing } from '../../timing/lib/timing.js';

function transformHits(
  track: DrumTrack,
  timing: Timing,
  transform: (hit: number, gridSize: number) => number,
): DrumTrack {
  const snapshot = createDrumTrack(track);
  const gridSize = drumTrackGridSize(snapshot, timing);
  const map = (hits: readonly number[]) =>
    hits
      .map((hit) => transform(hit, gridSize))
      .sort((left, right) => left - right);
  return createDrumTrack({
    ...snapshot,
    hits: {
      kick: map(snapshot.hits.kick),
      snare: map(snapshot.hits.snare),
      hiHat: map(snapshot.hits.hiHat),
      rimshot: map(snapshot.hits.rimshot),
    },
  });
}

/** Moves hits by integer grid slots, wrapping within the track's one-bar grid. */
export function rotateDrumTrack(
  track: DrumTrack,
  slots: number,
  timing: Timing = createTiming(),
): DrumTrack {
  if (!Number.isSafeInteger(slots))
    throw new RangeError(
      'Drum rotation must be a safe integer number of grid slots.',
    );
  return transformHits(track, timing, (hit, size) => {
    const remainder = slots % size;
    const shift = remainder < 0 ? remainder + size : remainder;
    // Avoid overflowing a safe grid size when adding the shift.
    return hit >= size - shift ? hit - (size - shift) : hit + shift;
  });
}

/** Mirrors grid slots: slot zero moves to the last slot, and vice versa. */
export function reverseDrumTrack(
  track: DrumTrack,
  timing: Timing = createTiming(),
): DrumTrack {
  return transformHits(track, timing, (hit, size) => size - 1 - hit);
}
