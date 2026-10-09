import { defaultComposerDrums } from './lib/drums.js';
import { bassComposerTrack, defaultComposerTrack } from './lib/tracks.js';
import { parseProject } from './lib/project.js';

export const exampleProject = parseProject({
  version: 3,
  drums: defaultComposerDrums(),
  tracks: [{ ...defaultComposerTrack(), name: 'piano' }],
  name: 'My first progression',
  tonic: 'C',
  mode: 'major',
  degrees: ['I', 'V', 'vi', 'IV'],
  bpm: 100,
  beatsPerChord: 4,
});

/** One-bar visual drum groove, repeated alongside the chord phrase. */
export const exampleDrumProject = parseProject({
  ...exampleProject,
  name: 'Chords and backbeat',
  drums: { ...exampleProject.drums, enabled: true },
});

/** Piano chords and root-note bass share the progression, with a drum backbeat. */
export const exampleBandProject = parseProject({
  ...exampleDrumProject,
  name: 'My first band',
  tracks: [...exampleDrumProject.tracks, bassComposerTrack()],
});
