import {
  createSection,
  sectionDurationInBeats,
  type Section,
} from '../../sections/lib/section.js';
import { createTiming, type Timing } from '../../timing/lib/timing.js';

export interface ArrangementEntry {
  readonly section: Section;
  readonly repeat?: number;
}

export interface Arrangement {
  readonly timing: Timing;
  readonly entries: readonly ArrangementEntry[];
}

/** Snapshots a nonempty sequence; repeats restart the section each time. */
export function createArrangement(
  entries: readonly ArrangementEntry[],
  timing: Timing = createTiming(),
): Arrangement {
  if (!entries.length)
    throw new RangeError('An arrangement must contain at least one section.');
  const checkedTiming = createTiming(timing.bpm, timing.timeSignature);
  let total = 0;
  const checkedEntries = entries.map(({ section, repeat = 1 }) => {
    if (!Number.isSafeInteger(repeat) || repeat <= 0) {
      throw new RangeError(
        'Section repeat count must be a positive safe integer.',
      );
    }
    const snapshot = createSection(section);
    total += sectionDurationInBeats(snapshot, checkedTiming) * repeat;
    if (!Number.isFinite(total))
      throw new RangeError('Arrangement duration is too large.');
    return { section: snapshot, repeat };
  });
  return { timing: checkedTiming, entries: checkedEntries };
}

export function arrangementDurationInBeats(arrangement: Arrangement): number {
  const checked = createArrangement(arrangement.entries, arrangement.timing);
  return checked.entries.reduce(
    (total, entry) =>
      total +
      sectionDurationInBeats(entry.section, checked.timing) *
        (entry.repeat ?? 1),
    0,
  );
}
