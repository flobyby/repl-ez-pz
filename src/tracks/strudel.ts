import { note, timeCat } from '@strudel/web';
import { toStrudelStrum } from '../strumming/strudel.js';
import { toStrudelPolyphonySequence } from '../polyphony/strudel.js';
import type { Track } from './lib/track.js';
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
  const meter = track.timeSignature ?? timing?.timeSignature;
  const length =
    timing && meter ? durationInBeats(track.stepDuration ?? bars(1), meter) : 1;
  const strum = track.strum;
  let pattern;
  if (strum && meter && track.steps.length) {
    const steps = track.steps.map((step) =>
      toStrudelStrum(step, strum, length, meter),
    );
    pattern = track.muted
      ? note('~')
      : timeCat(...steps.map((step): [number, typeof step] => [1, step])).slow(
          steps.length * length,
        );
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
