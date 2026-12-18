import type { ComposerSection } from './project.js';

export interface ChordTiming {
  readonly enabled: boolean;
  /** Quarter-note beats, in degree order. Kept when switching to shared timing. */
  readonly beats: readonly number[];
}

export const noteLengths = new Map<number, string>([
  [4, 'Whole'],
  [3, 'Dotted half'],
  [2, 'Half'],
  [1.5, 'Dotted quarter'],
  [1, 'Quarter'],
  [0.75, 'Dotted eighth'],
  [0.5, 'Eighth'],
  [0.25, 'Sixteenth'],
]);

export function noteLengthLabel(beats: number) {
  return noteLengths.get(beats) ?? `${beats} beats`;
}

export function phraseTiming(section: ComposerSection) {
  const lengths = section.chordTiming?.enabled
    ? section.chordTiming.beats
    : section.degrees.map(() => section.beatsPerChord);
  const total = lengths.reduce((sum, value) => sum + value, 0);
  const bars = Math.ceil(total / 4);
  // Voice leading only sees sounding chords. Map each timed slot back to its voicing.
  let index = 0;
  const chordIndices = section.degrees.map((degree) =>
    degree === null ? null : index++,
  );
  return { lengths, total, bars, rest: bars * 4 - total, chordIndices };
}

/** One unit fits a readable chord label. Tiny padding rests never enlarge the whole phrase. */
export function chordTileUnits({
  lengths,
  rest,
}: ReturnType<typeof phraseTiming>) {
  const shortest = Math.min(...lengths);
  const units = lengths.map((length) => length / shortest);
  if (rest > 0) units.push(Math.max(1, rest / shortest));
  return units;
}

/** Move a whole slot, including any duration saved while shared timing is active. */
export function moveChordSlot(
  degrees: ComposerSection['degrees'],
  lengths: readonly number[] | undefined,
  from: number,
  to: number,
) {
  const order = degrees.map((_, index) => index);
  order.splice(to, 0, order.splice(from, 1)[0]);
  return {
    degrees: order.map((i) => degrees[i]),
    lengths: lengths && order.map((i) => lengths[i]),
  };
}
