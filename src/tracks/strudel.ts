import { note, timeCat } from '@strudel/web';
import { toStrudelStrum } from '../strumming/strudel.js';
import {
  toStrudelPolyphony,
  toStrudelPolyphonySequence,
} from '../polyphony/strudel.js';
import { trackStepDurationsInBeats, type Track } from './lib/track.js';
import { bars, durationInBeats, type Timing } from '../timing/lib/timing.js';
import type { Instrument } from '../instruments/lib/instrument.js';
import {
  instrumentPresets,
  isInstrument,
  type Oscillator,
} from '../instruments/strudel.js';

export type TrackSound = Oscillator | Instrument;

/** Builds a pattern without initializing audio or starting playback. */
export function toStrudelTrack(
  track: Track,
  sound: TrackSound = track.instrument ?? 'triangle',
  timing?: Timing,
) {
  if (track.strum && !timing)
    throw new RangeError('Strumming requires shared timing.');
  const hasStepDurations = track.steps.some(
    (step) => step.duration !== undefined,
  );
  if (hasStepDurations && !timing)
    throw new RangeError('Step durations require shared timing.');
  const meter = track.timeSignature ?? timing?.timeSignature;
  const length =
    timing && meter ? durationInBeats(track.stepDuration ?? bars(1), meter) : 1;
  const strum = track.strum;
  const durations = timing ? trackStepDurationsInBeats(track, timing) : [];
  let pattern;
  if ((strum || hasStepDurations) && meter && track.steps.length) {
    const steps = track.steps.map((step, index) =>
      strum
        ? toStrudelStrum(step, strum, durations[index], meter)
        : note(toStrudelPolyphony(step)),
    );
    pattern = track.muted
      ? note('~')
      : timeCat(
          ...steps.map((step, index): [number, typeof step] => [
            durations[index],
            step,
          ]),
        ).slow(durations.reduce((total, duration) => total + duration, 0));
  } else {
    pattern = note(track.muted ? '~' : toStrudelPolyphonySequence(track.steps));
    if (timing) pattern = pattern.slow(length);
  }
  pattern = pattern
    .sound(isInstrument(sound) ? instrumentPresets[sound].sound : sound)
    .gain(track.gain);
  if (isInstrument(sound)) {
    const preset = instrumentPresets[sound];
    pattern = pattern
      .attack(preset.attack)
      .release(preset.release)
      .lpf(preset.cutoff);
  }
  return pattern;
}
