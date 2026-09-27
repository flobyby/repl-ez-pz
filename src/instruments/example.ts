import { bass, guitar, piano } from './lib/instrument.js';
import { exampleBassTrack, exampleChordTrack } from '../tracks/example.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';

const bassPart = bass({ steps: exampleBassTrack.steps });
export const exampleInstruments = createArrangement(
  [
    {
      section: createSection({
        name: 'Piano and bass',
        bars: 4,
        tracks: [piano({ steps: exampleChordTrack.steps }), bassPart],
      }),
    },
    {
      section: createSection({
        name: 'Guitar and bass',
        bars: 4,
        tracks: [guitar({ steps: exampleChordTrack.steps }), bassPart],
      }),
    },
  ],
  createTiming(100),
);
