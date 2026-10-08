import { polyphony } from '../polyphony/lib/polyphony.js';
import { timedStep } from '../tracks/lib/step.js';
import { beats, createTiming } from '../timing/lib/timing.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import {
  createPattern,
  repeatPattern,
  transposePattern,
} from './lib/pattern.js';

/** A one-bar phrase with a rest and mixed note lengths. */
export const examplePhrase = createPattern([
  timedStep(polyphony([{ note: 'C', octave: 4 }]), beats(0.5)),
  timedStep(polyphony([{ note: 'E', octave: 4 }]), beats(0.5)),
  timedStep(polyphony([]), beats(1)),
  timedStep(polyphony([{ note: 'G', octave: 4 }]), beats(2)),
]);

export const examplePatterns = createArrangement(
  [
    {
      section: createSection({
        name: 'Original phrase',
        bars: 2,
        tracks: [piano({ steps: repeatPattern(examplePhrase, 2).steps })],
      }),
    },
    {
      section: createSection({
        name: 'Transposed phrase',
        bars: 2,
        tracks: [
          piano({
            steps: repeatPattern(transposePattern(examplePhrase, 7), 2).steps,
          }),
        ],
      }),
    },
  ],
  createTiming(100),
);
