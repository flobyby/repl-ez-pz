import type { Chord, Note } from '../../chords/chord.js';

export interface Pitch {
  readonly note: Note;
  readonly octave: number;
}

export type VoicingSpacing = 'closed' | 'drop2';

export interface VoicingOptions {
  /** Octave of the root before inversion. Defaults to 4. */
  readonly octave?: number;
  /** Number of bottom notes moved up an octave. Defaults to 0. */
  readonly inversion?: number;
  /** Drop-2 lowers the second-highest voice one octave. Defaults to closed. */
  readonly spacing?: VoicingSpacing;
  /** Octave shifts for each voice after inversion and spacing, before sorting. */
  readonly octaveOffsets?: readonly number[];
}

const semitones: Readonly<Record<Note, number>> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

export function pitchHeight(pitch: Pitch): number {
  return pitch.octave * 12 + semitones[pitch.note];
}

/** Builds ascending pitches, preserving octave crossings within the chord. */
export function voiceChord(
  chord: Chord,
  options: VoicingOptions = {},
): readonly Pitch[] {
  const {
    octave = 4,
    inversion = 0,
    spacing = 'closed',
    octaveOffsets,
  } = options;
  if (spacing !== 'closed' && spacing !== 'drop2')
    throw new RangeError('Voicing spacing must be closed or drop2.');
  if (!Number.isSafeInteger(octave))
    throw new RangeError('Octave must be an integer.');
  if (
    !Number.isInteger(inversion) ||
    inversion < 0 ||
    inversion >= chord.notes.length
  ) {
    throw new RangeError('Inversion must select a note in the chord.');
  }
  if (
    octaveOffsets !== undefined &&
    (octaveOffsets.length !== chord.notes.length ||
      octaveOffsets.some((offset) => !Number.isSafeInteger(offset)))
  ) {
    throw new RangeError('Provide one integer octave offset per chord note.');
  }

  let currentOctave = octave;
  const closed = chord.notes.map((note, index): Pitch => {
    if (index > 0 && semitones[note] < semitones[chord.notes[index - 1]])
      currentOctave += 1;
    return { note, octave: currentOctave };
  });
  const inverted = [
    ...closed.slice(inversion),
    ...closed
      .slice(0, inversion)
      .map((pitch) => ({ ...pitch, octave: pitch.octave + 1 })),
  ];
  return inverted
    .map((pitch, index) => ({
      ...pitch,
      octave:
        pitch.octave +
        (spacing === 'drop2' && index === inverted.length - 2 ? -1 : 0) +
        (octaveOffsets?.[index] ?? 0),
    }))
    .sort((left, right) => pitchHeight(left) - pitchHeight(right));
}
