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

export interface ArrangementPlaybackOptions {
  readonly mode?: 'loop' | 'once';
  /** Called after a one-shot arrangement finishes, but not after manual Stop. */
  readonly onEnded?: () => void;
  readonly signal?: AbortSignal;
}

function validateMode(options: ArrangementPlaybackOptions): void {
  if (
    options.mode !== undefined &&
    options.mode !== 'loop' &&
    options.mode !== 'once'
  )
    throw new RangeError('Unknown arrangement playback mode.');
}

/** Every section occurrence starts at phase zero. Looping is the default. */
export function toStrudelArrangement(
  arrangement: Arrangement,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
  options: ArrangementPlaybackOptions = {},
) {
  validateMode(options);
  const checked = createArrangement(arrangement.entries, arrangement.timing);
  const duration = arrangementDurationInBeats(checked);
  // timeCat compresses each input into its slot; undo that compression first.
  const pattern = timeCat(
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
  return options.mode === 'once'
    ? pattern.filterWhen((time) => Number(time) >= 0 && Number(time) < duration)
    : pattern;
}

export async function playArrangement(
  arrangement: Arrangement,
  sound: SectionSoundSelector = (track) => track.instrument ?? 'triangle',
  options: ArrangementPlaybackOptions = {},
): Promise<void> {
  const checked = createArrangement(arrangement.entries, arrangement.timing);
  validateMode(options);
  const engine = await initializeTimedAudio({
    pitched: [],
    drums: checked.entries.flatMap(({ section }) => section.drums),
  });
  if (options.signal?.aborted) return;
  // Strudel installs its mini-notation parser during initialization.
  const pattern = toStrudelArrangement(checked, sound, options);
  if (options.mode !== 'once') {
    pattern.play();
    return;
  }

  // Silent intros (or entirely silent arrangements) have no tempo events.
  engine.setCps(checked.timing.bpm / 60);
  await engine.setPattern(pattern, true);
  if (options.signal?.aborted) {
    engine.stop();
    return;
  }
  const duration = arrangementDurationInBeats(checked);
  // Follow the audio clock, including suspended audio contexts. The pattern
  // itself excludes the next loop even when browser timers are delayed.
  // Keep this engine's reference so completion cannot stop a newer song.
  const checkEnd = () => {
    if (!engine.scheduler.started) return;
    if (options.signal?.aborted) {
      engine.stop();
      return;
    }
    if (engine.scheduler.now() >= duration) {
      engine.stop();
      options.onEnded?.();
      return;
    }
    setTimeout(checkEnd, 100);
  };
  checkEnd();
}
