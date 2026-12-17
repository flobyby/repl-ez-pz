import { createArrangement } from '../../arrangements/lib/arrangement.js';
import { createSection } from '../../sections/lib/section.js';
import { createTiming } from '../../timing/lib/timing.js';
import { DrumKit } from '../../drums/lib/kits.js';
import { getDrumLoop, type DrumVoice } from '../../drums/lib/loops.js';
import { createDrumTrack } from '../../tracks/lib/drum-track.js';

export const composerDrumVoices = [
  'kick',
  'snare',
  'hiHat',
  'rimshot',
] as const satisfies readonly DrumVoice[];
export const composerDrumSlots = 32;
export interface ComposerDrums {
  readonly enabled: boolean;
  readonly kit: DrumKit;
  readonly gain: number;
  readonly hits: Readonly<Record<DrumVoice, readonly number[]>>;
}
export function defaultComposerDrums(): ComposerDrums {
  return {
    enabled: false,
    kit: DrumKit.TR808,
    gain: 0.65,
    hits: getDrumLoop('rock.simple').hits,
  };
}
export function parseComposerDrums(value: unknown): ComposerDrums {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Drums must be an object.');
  const data = value as Record<string, unknown>;
  if (typeof data.enabled !== 'boolean')
    throw new RangeError('Drum enabled must be true or false.');
  const kit = Object.values(DrumKit).find((kit) => kit === data.kit);
  if (!kit) throw new RangeError('Choose a valid drum kit.');
  if (
    typeof data.gain !== 'number' ||
    !Number.isFinite(data.gain) ||
    data.gain < 0 ||
    data.gain > 1
  )
    throw new RangeError('Drum gain must be between 0 and 1.');
  if (
    typeof data.hits !== 'object' ||
    data.hits === null ||
    Array.isArray(data.hits)
  )
    throw new RangeError('Drum hits must be an object.');
  const hits = data.hits as Record<string, unknown>;
  const read = (voice: DrumVoice): number[] => {
    const positions = hits[voice];
    if (
      !Array.isArray(positions) ||
      positions.length > composerDrumSlots ||
      positions.some(
        (position) =>
          typeof position !== 'number' ||
          !Number.isInteger(position) ||
          position < 0 ||
          position >= composerDrumSlots,
      ) ||
      new Set(positions).size !== positions.length
    )
      throw new RangeError(
        'Drum hits must be unique integer slots from 0 to 31.',
      );
    return [...positions].sort((a, b) => a - b);
  };
  return {
    enabled: data.enabled,
    kit,
    gain: data.gain,
    hits: {
      kick: read('kick'),
      snare: read('snare'),
      hiHat: read('hiHat'),
      rimshot: read('rimshot'),
    },
  };
}
export function composerDrumTrack(drums: ComposerDrums) {
  return createDrumTrack({
    name: 'Drums',
    bars: 1,
    subdivisions: 8,
    kit: drums.kit,
    gain: drums.gain,
    hits: drums.hits,
  });
}

/** Audition the grid independently of the section's enable switch. */
export function drumPreview(drums: ComposerDrums, bpm: number) {
  return createArrangement(
    [
      {
        section: createSection({
          name: 'Drums',
          bars: 1,
          drums: [composerDrumTrack(drums)],
        }),
      },
    ],
    createTiming(bpm),
  );
}
