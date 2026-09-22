export interface TimeSignature {
  readonly beatsPerBar: number;
  readonly beatUnit: 1 | 2 | 4 | 8 | 16;
}

export interface Timing {
  /** Quarter notes per minute, including in meters such as 6/8. */
  readonly bpm: number;
  readonly timeSignature: TimeSignature;
}

export type Duration =
  | { readonly unit: 'beats'; readonly value: number }
  | { readonly unit: 'bars'; readonly value: number };

function positive(value: number): void {
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError('Timing values must be finite and positive.');
}

export function timeSignature(
  beatsPerBar: number,
  beatUnit: TimeSignature['beatUnit'] = 4,
): TimeSignature {
  if (
    !Number.isSafeInteger(beatsPerBar) ||
    beatsPerBar <= 0 ||
    ![1, 2, 4, 8, 16].includes(beatUnit)
  ) {
    throw new RangeError(
      'Time signature requires a positive integer numerator and a supported note denominator.',
    );
  }
  return { beatsPerBar, beatUnit };
}

export function createTiming(
  bpm = 120,
  meter: TimeSignature = timeSignature(4),
): Timing {
  positive(bpm);
  return {
    bpm,
    timeSignature: timeSignature(meter.beatsPerBar, meter.beatUnit),
  };
}

/** Beats always mean quarter-note beats, not denominator-dependent pulses. */
export function beats(value: number): Duration {
  positive(value);
  return { unit: 'beats', value };
}
export function bars(value: number): Duration {
  positive(value);
  return { unit: 'bars', value };
}

export function beatsPerBar(meter: TimeSignature): number {
  timeSignature(meter.beatsPerBar, meter.beatUnit);
  return (meter.beatsPerBar * 4) / meter.beatUnit;
}

export function durationInBeats(
  duration: Duration,
  meter: TimeSignature,
): number {
  positive(duration.value);
  return duration.unit === 'bars'
    ? duration.value * beatsPerBar(meter)
    : duration.value;
}

export function durationInSeconds(duration: Duration, timing: Timing): number {
  positive(timing.bpm);
  return (durationInBeats(duration, timing.timeSignature) * 60) / timing.bpm;
}
