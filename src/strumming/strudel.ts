import { note, stack, timeCat } from '@strudel/web';
import type { Polyphony } from '../polyphony/lib/polyphony.js';
import type { TimeSignature } from '../timing/lib/timing.js';
import { strumPitches, type Strum } from './lib/strum.js';

/** A normalized one-cycle step; its caller restores the step's beat duration. */
export function toStrudelStrum(
  group: Polyphony,
  options: Strum,
  length: number,
  meter: TimeSignature,
) {
  const voices = strumPitches(group, options, length, meter);
  if (!voices.length) return note('~');
  return stack(
    ...voices.map(({ pitch, offset }) => {
      const voice = note(`${pitch.note.toLowerCase()}${pitch.octave}`);
      return offset === 0
        ? voice
        : timeCat([offset, note('~')], [length - offset, voice]);
    }),
  );
}
