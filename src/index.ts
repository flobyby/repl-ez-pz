export { Chord } from './chords/chord.js';
export { normalizeNote } from './notes/lib/note.js';
export type { FlatNote, NoteInput } from './notes/lib/note.js';
export {
  createPattern,
  repeatPattern,
  transposePattern,
  reversePattern,
  stretchPattern,
} from './patterns/lib/pattern.js';
export type { Pattern } from './patterns/lib/pattern.js';
export { strum, strumPitches } from './strumming/lib/strum.js';
export type { Strum, StrummedPitch } from './strumming/lib/strum.js';
export { bass, guitar, piano } from './instruments/lib/instrument.js';
export type {
  Instrument,
  InstrumentOptions,
} from './instruments/lib/instrument.js';
export type { Note } from './chords/chord.js';
export { createProgression } from './progressions/lib/progression.js';
export type {
  Degree,
  ProgressionMode,
  ProgressionOptions,
} from './progressions/lib/progression.js';
export { voiceChord } from './voicings/lib/voicing.js';
export { voiceLead } from './voice-leading/lib/voice-leading.js';
export type { VoiceLeadingOptions } from './voice-leading/lib/voice-leading.js';
export type {
  Pitch,
  VoicingOptions,
  VoicingSpacing,
} from './voicings/lib/voicing.js';
export { polyphony } from './polyphony/lib/polyphony.js';
export type { Polyphony } from './polyphony/lib/polyphony.js';
export { createTrack } from './tracks/lib/track.js';
export { timedStep } from './tracks/lib/step.js';
export type { TrackStep } from './tracks/lib/step.js';
export {
  trackDurationInBeats,
  trackStepDurationsInBeats,
} from './tracks/lib/track.js';
export type { Track, TrackOptions } from './tracks/lib/track.js';
export {
  drumLoops,
  getDrumLoop,
  drumLoopCyclesPerSecond,
} from './drums/lib/loops.js';
export type { DrumLoop, DrumLoopId, DrumVoice } from './drums/lib/loops.js';
export { DrumKit, drumKits } from './drums/lib/kits.js';
export { rotateDrumTrack, reverseDrumTrack } from './drums/lib/transform.js';
export {
  createTiming,
  timeSignature,
  beats,
  bars,
  beatsPerBar,
  durationInBeats,
  durationInSeconds,
} from './timing/lib/timing.js';
export type { Timing, TimeSignature, Duration } from './timing/lib/timing.js';
export {
  createDrumTrack,
  drumTrackGridSize,
  drumTrackDurationInBeats,
} from './tracks/lib/drum-track.js';
export type { DrumTrack, DrumTrackOptions } from './tracks/lib/drum-track.js';
export {
  createSection,
  sectionDurationInBeats,
} from './sections/lib/section.js';
export type { Section, SectionOptions } from './sections/lib/section.js';
export {
  createArrangement,
  arrangementDurationInBeats,
} from './arrangements/lib/arrangement.js';
export type {
  Arrangement,
  ArrangementEntry,
} from './arrangements/lib/arrangement.js';
