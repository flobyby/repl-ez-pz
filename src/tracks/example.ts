import { polyphony } from '../polyphony/lib/polyphony.js';
import { createProgression } from '../progressions/lib/progression.js';
import { voiceChord } from '../voicings/lib/voicing.js';
import { createTrack } from './lib/track.js';

const progression = createProgression('C', ['I', 'V', 'IV', 'vi']);

export const exampleChordTrack = createTrack({
  name: 'Chords',
  steps: progression.map((chord) => polyphony(voiceChord(chord))),
  gain: 0.25,
});

export const exampleBassTrack = createTrack({
  name: 'Bass',
  steps: progression.map((chord) =>
    polyphony([{ note: chord.root, octave: 2 }]),
  ),
  gain: 0.4,
});

/** Equal-length parts loop together with a shared one-step-per-cycle timing. */
export const exampleTracks = [exampleChordTrack, exampleBassTrack] as const;
