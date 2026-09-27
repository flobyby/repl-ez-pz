import { pure } from '@strudel/web';
import type { Timing } from '../timing/lib/timing.js';
import {
  initializeTimedAudio,
  toStrudelEnsemble,
  type TimedParts,
} from '../timing/strudel.js';
import type { Track } from '../tracks/lib/track.js';
import type { TrackSound } from '../tracks/strudel.js';
import { sectionDurationInBeats, type Section } from './lib/section.js';

/** Sound selection stays outside the pure section model. */
export type SectionSoundSelector = (track: Track) => TrackSound;

function sectionParts(
  section: Section,
  sound: SectionSoundSelector,
): TimedParts {
  return {
    pitched: section.tracks.map((track) => ({ track, sound: sound(track) })),
    drums: section.drums,
  };
}

/** Repeats a section, resetting all track phases at its song-bar boundary. */
export function toStrudelSection(
  section: Section,
  timing: Timing,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
) {
  const length = sectionDurationInBeats(section, timing);
  return pure(toStrudelEnsemble(sectionParts(section, sound), timing))
    .slow(length)
    .restartJoin();
}

export async function playSection(
  section: Section,
  timing: Timing,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
): Promise<void> {
  sectionDurationInBeats(section, timing);
  const parts = sectionParts(section, sound);
  await initializeTimedAudio(parts);
  pure(toStrudelEnsemble(parts, timing))
    .slow(sectionDurationInBeats(section, timing))
    .restartJoin()
    .play();
}
