import { note } from '@strudel/web';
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
  let pattern = note(
    track.muted ? '~' : toStrudelPolyphonySequence(track.steps),
  )
    .sound(isInstrument(sound) ? instrumentPresets[sound].sound : sound)
    .gain(track.gain);
  if (isInstrument(sound)) {
    const preset = instrumentPresets[sound];
    pattern = pattern
      .attack(preset.attack)
      .release(preset.release)
      .lpf(preset.cutoff);
  }
  return timing
    ? pattern.slow(
        durationInBeats(
          track.stepDuration ?? bars(1),
          track.timeSignature ?? timing.timeSignature,
        ),
      )
    : pattern;
}
