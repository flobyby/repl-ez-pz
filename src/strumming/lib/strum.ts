import { polyphony, type Polyphony } from '../../polyphony/lib/polyphony.js';
import { pitchHeight, type Pitch } from '../../voicings/lib/voicing.js';
import {
  beats,
  durationInBeats,
  timeSignature,
  type Duration,
  type TimeSignature,
} from '../../timing/lib/timing.js';

export interface Strum {
  readonly spacing: Duration;
  readonly direction: 'ascending' | 'descending';
}
export interface StrummedPitch {
  readonly pitch: Pitch;
  readonly offset: number;
}

/** Gap between adjacent chord voices; defaults to a sixteenth of a quarter-note beat. */
export function strum(
  spacing: Duration = beats(1 / 16),
  direction: Strum['direction'] = 'ascending',
): Strum {
  durationInBeats(spacing, timeSignature(4));
  if (direction !== 'ascending' && direction !== 'descending')
    throw new RangeError('Unknown strum direction.');
  return { spacing: { ...spacing }, direction };
}

/** Sorts by sounding pitch, then schedules voices within one step (in quarter-note beats). */
export function strumPitches(
  group: Polyphony,
  options: Strum,
  length: number,
  meter: TimeSignature,
): readonly StrummedPitch[] {
  const checked = strum(options.spacing, options.direction);
  if (!Number.isFinite(length) || length <= 0)
    throw new RangeError('Strum step length must be finite and positive.');
  const gap = durationInBeats(checked.spacing, meter);
  const pitches = [...polyphony(group.pitches).pitches].sort(
    (a, b) => pitchHeight(a) - pitchHeight(b),
  );
  if (checked.direction === 'descending') pitches.reverse();
  if (pitches.length > 1 && (pitches.length - 1) * gap >= length)
    throw new RangeError('Strum must fit within its step.');
  return pitches.map((pitch, index) => ({ pitch, offset: index * gap }));
}
