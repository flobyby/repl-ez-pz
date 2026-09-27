import { guitar } from '../instruments/lib/instrument.js';
import { exampleChordTrack } from '../tracks/example.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { beats, createTiming } from '../timing/lib/timing.js';
import { strum } from './lib/strum.js';

export const exampleStrumming = createArrangement(
  (['ascending', 'descending'] as const).map((direction) => ({
    section: createSection({
      name: direction,
      bars: 4,
      tracks: [
        guitar({
          steps: exampleChordTrack.steps,
          strum: strum(beats(1 / 8), direction),
        }),
      ],
    }),
  })),
  createTiming(100),
);
