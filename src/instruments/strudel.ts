import type { Instrument } from './lib/instrument.js';

export type Oscillator = 'sine' | 'triangle' | 'sawtooth' | 'square';
interface InstrumentPreset {
  readonly sound: Oscillator;
  readonly attack: number;
  readonly release: number;
  readonly cutoff: number;
}

/** Synthesized approximations using built-in oscillators; no optional sample packs. */
export const instrumentPresets: Readonly<Record<Instrument, InstrumentPreset>> =
  {
    bass: { sound: 'sine', attack: 0.01, release: 0.15, cutoff: 800 },
    guitar: { sound: 'sawtooth', attack: 0.005, release: 0.25, cutoff: 2200 },
    piano: { sound: 'triangle', attack: 0.005, release: 0.7, cutoff: 4000 },
  };

export function isInstrument(
  sound: Oscillator | Instrument,
): sound is Instrument {
  return sound === 'bass' || sound === 'guitar' || sound === 'piano';
}
