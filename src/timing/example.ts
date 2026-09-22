import { Chord } from '../chords/chord.js';
import { getDrumLoop } from '../drums/lib/loops.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { createTrack } from '../tracks/lib/track.js';
import { createDrumTrack } from '../tracks/lib/drum-track.js';
import { voiceChord } from '../voicings/lib/voicing.js';
import { bars, beats, createTiming, timeSignature } from './lib/timing.js';

export const exampleTiming = createTiming(100, timeSignature(4));
export const timingChords = createTrack({
  name: 'Chords',
  steps: [polyphony(voiceChord(Chord.major('C')))],
  stepDuration: bars(1),
  gain: 0.2,
});
export const timingBass = createTrack({
  name: 'Bass',
  steps: [polyphony([{ note: 'C', octave: 2 }])],
  stepDuration: beats(1),
  gain: 0.3,
});
const rock = getDrumLoop('rock.simple');
export const timingDrums = createDrumTrack({
  name: 'Rock drums',
  hits: rock.hits,
  subdivisions: rock.subdivisions,
});

/** Explicit 7/4 override: beat indices 0–6, all sharing the ensemble's pulse. */
export const sevenBeatDrums = createDrumTrack({
  name: 'Seven-beat drums',
  timeSignature: timeSignature(7),
  subdivisions: 1,
  hits: {
    kick: [0, 4],
    snare: [2, 6],
    hiHat: [0, 1, 2, 3, 4, 5, 6],
    rimshot: [],
  },
});

/** Three evenly spaced notes over two quarter-note beats. */
export const tripletTrack = createTrack({
  name: 'Three against two',
  steps: [polyphony([{ note: 'G', octave: 4 }])],
  stepDuration: beats(2 / 3),
  gain: 0.2,
});
