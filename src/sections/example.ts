import { Chord } from '../chords/chord.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { voiceChord } from '../voicings/lib/voicing.js';
import { createTrack } from '../tracks/lib/track.js';
import { bars, createTiming, timeSignature } from '../timing/lib/timing.js';
import { timingDrums, sevenBeatDrums } from '../timing/example.js';
import { createSection } from './lib/section.js';

export const sectionExampleTiming = createTiming(100, timeSignature(4));
const chords = createTrack({
  name: 'Verse chords',
  gain: 0.2,
  stepDuration: bars(2),
  steps: [Chord.major('C'), Chord.major('F')].map((chord) =>
    polyphony(voiceChord(chord)),
  ),
});

/** Four song bars, with two chords lasting two bars each. */
export const exampleVerse = createSection({
  name: 'Verse',
  bars: 4,
  tracks: [chords],
  drums: [timingDrums],
});

/** The 7/4 drum part restarts at the eight-beat section boundary. */
export const examplePolymeterSection = createSection({
  name: 'Polymeter section',
  bars: 2,
  tracks: [chords],
  drums: [sevenBeatDrums],
});
