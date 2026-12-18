import lemonAfterglow from '../../Lemon-Afterglow.json?raw';
import { replCode } from './repl.js';
import { lane, sectionEntry, defaultLanes } from './lib/lanes.js';
import { createPlaybackCursor } from './lib/cursor.js';
import { ProjectHistory } from './lib/history.js';
import { parseProjectLibrary } from './lib/library.js';
import { defaultComposerDrums } from './lib/drums.js';
import {
  bassComposerTrack,
  defaultComposerTrack,
  melodyComposerTrack,
} from './lib/tracks.js';
import { parseProject, readProject } from './lib/project.js';

export const exampleProject = parseProject({
  version: 12,
  lanes: defaultLanes(),
  drumPatterns: [],
  playlist: [sectionEntry(0, 1)],
  name: 'My first progression',
  bpm: 100,
  sections: [
    {
      name: 'My first progression',
      repeat: 1,
      tracks: [{ ...defaultComposerTrack(), name: 'piano' }],
      tonic: 'C',
      mode: 'major',
      degrees: ['I', 'V', 'vi', 'IV'],
      beatsPerChord: 4,
    },
  ],
});

/** One-bar visual drum groove, repeated alongside the chord phrase. */
export const exampleDrumProject = parseProject({
  ...exampleProject,
  name: 'Chords and backbeat',
  drumPatterns: [
    { name: 'Backbeat', drums: { ...defaultComposerDrums(), enabled: true } },
  ],
  playlist: [sectionEntry(0, 1, 0)],
});

/** Piano chords and root-note bass share the progression, with a drum backbeat. */
export const exampleBandProject = parseProject({
  ...exampleDrumProject,
  name: 'My first band',
  sections: exampleDrumProject.sections.map((section) => ({
    ...section,
    tracks: [...section.tracks, bassComposerTrack()],
  })),
});

/** Verse twice, then a brighter chorus: independent parts on a shared tempo. */
export const exampleSongProject = parseProject({
  ...exampleBandProject,
  name: 'Verse and chorus',
  playlist: [sectionEntry(0, 2, 0), sectionEntry(1, 1, 0)],
  sections: [
    { ...exampleBandProject.sections[0], name: 'Verse', repeat: 2 },
    {
      ...exampleBandProject.sections[0],
      name: 'Chorus',
      degrees: ['IV', 'V', 'I', 'I'],
      beatsPerChord: 2,
    },
  ],
});

/** Library metadata is separate from the portable song format. */
export const exampleSavedLibrary = parseProjectLibrary({
  version: 1,
  projects: [
    {
      id: 'progression',
      updatedAt: '2026-10-09T12:00:00Z',
      project: exampleProject,
    },
    {
      id: 'song',
      updatedAt: '2026-10-09T12:01:00Z',
      project: exampleSongProject,
    },
  ],
});

/** Sustained piano chords with an offbeat root-note bass rhythm. */
export const exampleRhythmProject = parseProject({
  ...exampleBandProject,
  name: 'Chords and offbeat bass',
  sections: exampleBandProject.sections.map((section) => ({
    ...section,
    tracks: section.tracks.map((track) =>
      track.voicing === 'bass'
        ? { ...track, rhythm: [false, true, false, true] }
        : track,
    ),
  })),
});

/** An independent four-note phrase over sustained chords and offbeat bass. */
export const exampleMelodyProject = parseProject({
  ...exampleRhythmProject,
  name: 'My first melody',
  sections: exampleRhythmProject.sections.map((section) => ({
    ...section,
    tracks: [...section.tracks, melodyComposerTrack()],
  })),
});

/** Short pickup, longer answer, short note, and a long rest. */
export const exampleWeightedMelodyProject = parseProject({
  ...exampleMelodyProject,
  name: 'Short notes and long answers',
  sections: exampleMelodyProject.sections.map((section) => ({
    ...section,
    tracks: section.tracks.map((track) =>
      track.voicing === 'melody'
        ? { ...track, melodyWeights: [1, 2, 1, 4] }
        : track,
    ),
  })),
});

/** Three tied C4 slots sound as one long note, followed by a rest. */
export const exampleTiedMelodyProject = parseProject({
  ...exampleWeightedMelodyProject,
  name: 'A sustained melody',
  sections: exampleWeightedMelodyProject.sections.map((section) => ({
    ...section,
    tracks: section.tracks.map((track) =>
      track.voicing === 'melody'
        ? {
            ...track,
            melody: [
              { note: 'C', octave: 4 },
              { note: 'C', octave: 4 },
              { note: 'C', octave: 4 },
              null,
            ],
            melodyTies: [false, true, true, false],
          }
        : track,
    ),
  })),
});

/** Open this melody in the studio to explore unequal piano-roll widths and ties. */
export const examplePianoRollProject = exampleTiedMelodyProject;

/** Change the tempo, then restore the original project in one undo. */
export function exampleTempoUndo() {
  const initial = { project: exampleProject, section: 0, track: 0 };
  const history = new ProjectHistory(initial);
  history.record({ ...initial, project: { ...exampleProject, bpm: 120 } });
  return history.move('undo').project;
}

/** Follow the weighted melody on the third track, including its tied slots. */
export const examplePlaybackCursor = createPlaybackCursor(
  exampleTiedMelodyProject,
);

/** The same verse returns after the chorus with a different repeat count. */
export const exampleReusableSong = parseProject({
  ...exampleSongProject,
  playlist: [...exampleSongProject.playlist, sectionEntry(0, 1, 0)],
});

/** The returning verse uses a different groove from the opening verse. */
export const exampleDrumPlaylist = parseProject({
  ...exampleReusableSong,
  drumPatterns: [
    { name: 'Backbeat', drums: { ...defaultComposerDrums(), enabled: true } },
  ],
  playlist: [sectionEntry(0, 2), sectionEntry(1, 1, 0), sectionEntry(0, 1, 0)],
});

/** Layer two individual instruments with the same groove in a single column. */
export const exampleLayeredProject = parseProject({
  ...exampleDrumPlaylist,
  lanes: [lane('instrument'), lane('instrument'), lane('drums')],
  playlist: [
    {
      repeat: 2,
      clips: [
        { kind: 'instrument', section: 0, track: 0 },
        { kind: 'instrument', section: 0, track: 1 },
        { kind: 'drums', pattern: 0 },
      ],
    },
  ],
});

/** Paste this expression into the Strudel REPL. */
export const exampleReplCode = replCode(exampleLayeredProject);

/** Opening the studio loads the full demo. New project keeps the simple starter. */
export const startupProject = readProject(lemonAfterglow);

/** Smooth voice leading with three, four and five voices. */
export const exampleMixedChords = parseProject({
  ...exampleProject,
  sections: [
    { ...exampleProject.sections[0], degrees: ['I', 'bVII7', 'ii9', 'V9'] },
  ],
});

/** One bar with a half note, a quarter and two eighths. */
export const exampleChordLengths = parseProject({
  ...exampleMelodyProject,
  name: 'Quick turnaround',
  sections: exampleMelodyProject.sections.map((section) => ({
    ...section,
    chordTiming: { enabled: true, beats: [2, 1, 0.5, 0.5] },
  })),
});

/** One quarter-note break in the chord and bass parts. */
export const exampleChordRest = parseProject({
  ...exampleChordLengths,
  sections: [
    { ...exampleChordLengths.sections[0], degrees: ['I', null, 'vi', 'IV'] },
  ],
});

/** One four-beat melody that keeps its durations independently of the chords. */
export const exampleFixedMelody = parseProject({
  ...exampleMelodyProject,
  sections: exampleMelodyProject.sections.map((section) => ({
    ...section,
    tracks: section.tracks.map((track) =>
      track.voicing === 'melody'
        ? { ...track, melodyTiming: 'beats', melodyWeights: [2, 1, 0.5, 0.5] }
        : track,
    ),
  })),
});

/** In the section editor these four slots show a dotted note, an eighth rest,
 * a quarter note and a quarter rest. */
export const exampleNotation = parseProject({
  ...exampleChordRest,
  sections: [
    {
      ...exampleChordRest.sections[0],
      degrees: ['I', null, 'V', null],
      chordTiming: { enabled: true, beats: [1.5, 0.5, 1, 1] },
    },
  ],
});
