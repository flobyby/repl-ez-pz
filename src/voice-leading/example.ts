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
