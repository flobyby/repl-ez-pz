import { timeCat } from '@strudel/web';
import {
  toStrudelSection,
  type SectionSoundSelector,
} from '../sections/strudel.js';
import { sectionDurationInBeats } from '../sections/lib/section.js';
import { initializeTimedAudio } from '../timing/strudel.js';
import {
  createArrangement,
  arrangementDurationInBeats,
  type Arrangement,
} from './lib/arrangement.js';

/** Loops the complete arrangement; every section occurrence starts at phase zero. */
export function toStrudelArrangement(
  arrangement: Arrangement,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
) {
  const checked = createArrangement(arrangement.entries, arrangement.timing);
  const duration = arrangementDurationInBeats(checked);
  // timeCat compresses each input into its slot; undo that compression first.
  return timeCat(
    ...checked.entries.map(
      ({
        section,
        repeat = 1,
      }): [number, ReturnType<typeof toStrudelSection>] => {
        const length = sectionDurationInBeats(section, checked.timing) * repeat;
        return [
          length,
          toStrudelSection(section, checked.timing, sound).slow(1 / length),
        ];
      },
    ),
  )
    .slow(duration)
    .cps(checked.timing.bpm / 60);
}

export async function playArrangement(
  arrangement: Arrangement,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
): Promise<void> {
  const checked = createArrangement(arrangement.entries, arrangement.timing);
  const pattern = toStrudelArrangement(checked, sound);
  await initializeTimedAudio({
    pitched: [],
    drums: checked.entries.flatMap(({ section }) => section.drums),
  });
  pattern.play();
}
