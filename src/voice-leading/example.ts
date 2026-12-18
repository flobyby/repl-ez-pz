import { createProgression } from '../progressions/lib/progression.js';
import { voiceChord } from '../voicings/lib/voicing.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import { voiceLead } from './lib/voice-leading.js';

export const exampleChords = createProgression('C', ['I', 'V', 'vi', 'IV']);
export const exampleLedVoicings = voiceLead(exampleChords);

export const exampleDrop2Arrangement = createArrangement(
  (['closed', 'drop2'] as const).map((spacing) => ({
    section: createSection({
      name: spacing,
      bars: 4,
      tracks: [
        piano({
          steps: voiceLead(exampleChords, {
            spacing,
            strategy: 'global',
            loop: true,
          }).map(polyphony),
        }),
      ],
    }),
  })),
  createTiming(100),
);

/** Repeating C–D–C demonstrates a return to the opening voicing. */
export const exampleLoopChords = createProgression('C', ['I', 'II', 'I']);
export const exampleLoopVoiceLeading = createArrangement(
  [
    { name: 'Greedy loop', voicings: voiceLead(exampleLoopChords) },
    {
      name: 'Optimized loop',
      voicings: voiceLead(exampleLoopChords, {
        strategy: 'global',
        loop: true,
      }),
    },
  ].map(({ name, voicings }) => ({
    section: createSection({
      name,
      bars: 3,
      tracks: [piano({ steps: voicings.map(polyphony) })],
    }),
    repeat: 2,
  })),
  createTiming(100),
);

/** Four bars of root positions, then the same harmony with smaller movements. */
export const exampleVoiceLeading = createArrangement(
  [
    {
      name: 'Root positions',
      voicings: exampleChords.map((chord) => voiceChord(chord)),
    },
    { name: 'Automatic voice leading', voicings: exampleLedVoicings },
  ].map(({ name, voicings }) => ({
    section: createSection({
      name,
      bars: 4,
      tracks: [piano({ steps: voicings.map(polyphony) })],
    }),
  })),
  createTiming(100),
);

export const mixedVoicings = voiceLead(
  createProgression('C', ['I', 'ii9', 'V7', 'Imaj9']),
  { allowMixedSizes: true, strategy: 'global', loop: true },
);
