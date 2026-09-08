import { note } from '@strudel/web';
import { toStrudelPolyphonySequence } from '../polyphony/strudel.js';
import type { Track } from './lib/track.js';

export type TrackSound = 'sine' | 'triangle' | 'sawtooth' | 'square';

/** Builds a pattern without initializing audio or starting playback. */
export function toStrudelTrack(track: Track, sound: TrackSound) {
  return note(track.muted ? '~' : toStrudelPolyphonySequence(track.steps))
    .sound(sound)
    .gain(track.gain);
}
