import { polyphony, type Polyphony } from '../../polyphony/lib/polyphony.js';
import {
  durationInBeats,
  timeSignature,
  type Duration,
} from '../../timing/lib/timing.js';

/** Without an override, a step inherits the track's default duration. */
export interface TrackStep extends Polyphony {
  readonly duration?: Duration;
}

/** Assign a duration to a note, chord, or rest without changing its pitches. */
export function timedStep(group: Polyphony, duration: Duration): TrackStep {
  const length = durationInBeats(duration, timeSignature(4));
  if (!Number.isFinite(length))
    throw new RangeError('Step duration is too large.');
  return { ...polyphony(group.pitches), duration: { ...duration } };
}
