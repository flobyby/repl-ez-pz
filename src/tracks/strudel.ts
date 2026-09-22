import { note } from '@strudel/web';
import { toStrudelPolyphonySequence } from '../polyphony/strudel.js';
import type { Track } from './lib/track.js';
import { bars, durationInBeats, type Timing } from '../timing/lib/timing.js';

export type TrackSound = 'sine' | 'triangle' | 'sawtooth' | 'square';

/** Builds a pattern without initializing audio or starting playback. */
export function toStrudelTrack(
  track: Track,
  sound: TrackSound,
  timing?: Timing,
) {
  const pattern = note(
    track.muted ? '~' : toStrudelPolyphonySequence(track.steps),
  )
    .sound(sound)
    .gain(track.gain);
  return timing
    ? pattern.slow(
        durationInBeats(
          track.stepDuration ?? bars(1),
          track.timeSignature ?? timing.timeSignature,
        ),
      )
    : pattern;
}
