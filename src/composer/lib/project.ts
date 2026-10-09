import {
  defaultComposerDrums,
  parseComposerDrums,
  composerDrumTrack,
  type ComposerDrums,
} from './drums.js';
import {
  createProgression,
  type Degree,
  type ProgressionMode,
} from '../../progressions/lib/progression.js';
import { normalizeNote, type NoteInput } from '../../notes/lib/note.js';
import { voiceChord, type VoicingSpacing } from '../../voicings/lib/voicing.js';
import { voiceLead } from '../../voice-leading/lib/voice-leading.js';
import { polyphony } from '../../polyphony/lib/polyphony.js';
import { timedStep } from '../../tracks/lib/step.js';
import {
  bass,
  guitar,
  piano,
  type Instrument,
} from '../../instruments/lib/instrument.js';
import { beats, createTiming } from '../../timing/lib/timing.js';
import { createSection } from '../../sections/lib/section.js';
import { createArrangement } from '../../arrangements/lib/arrangement.js';

export interface ComposerProject {
  readonly version: 2;
  readonly drums: ComposerDrums;
  readonly name: string;
  readonly tonic: NoteInput;
  readonly mode: ProgressionMode;
  readonly degrees: readonly Degree[];
  readonly bpm: number;
  readonly instrument: Instrument;
  readonly spacing: VoicingSpacing;
  readonly octave: number;
  readonly voicing: 'root' | 'smooth';
  readonly beatsPerChord: number;
}
export const projectModes = [
  'major',
  'minor',
  'harmonicMinor',
  'melodicMinor',
] as const;
export const projectInstruments = ['piano', 'guitar', 'bass'] as const;
export const projectTonics: readonly NoteInput[] = [
  'C',
  'C#',
  'Db',
  'D',
  'D#',
  'Eb',
  'E',
  'F',
  'F#',
  'Gb',
  'G',
  'G#',
  'Ab',
  'A',
  'A#',
  'Bb',
  'B',
  'Cb',
  'Fb',
];
const romanDegrees = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;
export const projectDegrees: readonly Degree[] = romanDegrees.flatMap(
  (upper) => {
    const lower = upper.toLowerCase() as Lowercase<typeof upper>;
    const base = [
      upper,
      lower,
      `${lower}°`,
      `${upper}7`,
      `${lower}7`,
      `${upper}maj7`,
      `${lower}°7`,
      `${lower}ø7`,
    ] as const;
    return base.flatMap(
      (degree) => [degree, `b${degree}`, `#${degree}`] as const,
    );
  },
);
function choice<T extends string>(
  value: unknown,
  values: readonly T[],
  label: string,
): T {
  const found = values.find((candidate) => candidate === value);
  if (found === undefined) throw new RangeError(`Choose a valid ${label}.`);
  return found;
}
function number(
  value: unknown,
  min: number,
  max: number,
  label: string,
): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  )
    throw new RangeError(`${label} must be between ${min} and ${max}.`);
  return value;
}

/** Validates imported data and creates a detached, versioned project. */
export function parseProject(value: unknown): ComposerProject {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Project must be a JSON object.');
  const data = value as Record<string, unknown>;
  if (data.version !== 1 && data.version !== 2)
    throw new RangeError('This editor supports project versions 1 and 2.');
  if (
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    data.name.length > 80
  )
    throw new RangeError('Project name must contain 1–80 characters.');
  if (
    !Array.isArray(data.degrees) ||
    data.degrees.length < 1 ||
    data.degrees.length > 16
  )
    throw new RangeError('Use 1–16 chord degrees.');
  const degrees = data.degrees.map((degree) =>
    choice(degree, projectDegrees, 'chord degree'),
  );
  const project: ComposerProject = {
    version: 2,
    drums: parseComposerDrums(
      data.version === 1 ? defaultComposerDrums() : data.drums,
    ),
    name: data.name.trim(),
    tonic: choice(data.tonic, projectTonics, 'tonic'),
    mode: choice(data.mode, projectModes, 'scale'),
    degrees,
    bpm: number(data.bpm, 40, 240, 'Tempo'),
    instrument: choice(data.instrument, projectInstruments, 'instrument'),
    spacing: choice(data.spacing, ['closed', 'drop2'], 'spacing'),
    octave: number(data.octave, 2, 5, 'Octave'),
    voicing: choice(data.voicing, ['root', 'smooth'], 'voicing'),
    beatsPerChord: number(data.beatsPerChord, 0.25, 16, 'Beats per chord'),
  };
  if (!Number.isInteger(project.octave))
    throw new RangeError('Octave must be an integer.');
  normalizeNote(project.tonic);
  projectArrangement(project);
  return project;
}

/** The preview and code generator share this exact musical recipe. */
export function projectArrangement(project: ComposerProject) {
  const chords = createProgression(project.tonic, project.degrees, {
    mode: project.mode,
  });
  if (
    project.voicing === 'smooth' &&
    chords.some((chord) => chord.notes.length !== chords[0].notes.length)
  )
    throw new RangeError(
      'Smooth voicing needs equal voice counts. Use all triads, all sevenths, or root-position voicing.',
    );
  const voicings =
    project.voicing === 'smooth'
      ? voiceLead(chords, {
          octave: project.octave,
          minPitch: { note: 'C', octave: project.octave - 1 },
          maxPitch: { note: 'B', octave: project.octave + 2 },
          spacing: project.spacing,
          strategy: 'global',
          loop: true,
        })
      : chords.map((chord) =>
          voiceChord(chord, {
            octave: project.octave,
            spacing: project.spacing,
          }),
        );
  const steps = voicings.map((pitches) =>
    timedStep(polyphony(pitches), beats(project.beatsPerChord)),
  );
  const total = project.degrees.length * project.beatsPerChord;
  const bars = Math.ceil(total / 4);
  if (bars * 4 > total)
    steps.push(timedStep(polyphony([]), beats(bars * 4 - total)));
  const instrument = { bass, guitar, piano }[project.instrument];
  return createArrangement(
    [
      {
        section: createSection({
          name: project.name,
          bars,
          tracks: [instrument({ steps })],
          drums: project.drums.enabled
            ? [composerDrumTrack(project.drums)]
            : [],
        }),
      },
    ],
    createTiming(project.bpm),
  );
}

export function serializeProject(project: ComposerProject): string {
  return JSON.stringify(parseProject(project), null, 2);
}
export function readProject(text: string): ComposerProject {
  if (text.length > 100_000)
    throw new RangeError('Project JSON must be under 100 KB.');
  return parseProject(JSON.parse(text) as unknown);
}

/** Generates executable library code for a file in the repository root. */
export function projectCode(input: ComposerProject): string {
  const project = parseProject(input);
  const voicing =
    project.voicing === 'smooth'
      ? `voiceLead(chords, { octave: ${project.octave}, minPitch: { note: 'C', octave: ${project.octave - 1} }, maxPitch: { note: 'B', octave: ${project.octave + 2} }, spacing: ${JSON.stringify(project.spacing)}, strategy: 'global', loop: true })`
      : `chords.map((chord) => voiceChord(chord, { octave: ${project.octave}, spacing: ${JSON.stringify(project.spacing)} }))`;
  const total = project.degrees.length * project.beatsPerChord;
  const bars = Math.ceil(total / 4);
  const drumCode = project.drums.enabled
    ? `  drums: [createDrumTrack({ name: 'Drums', bars: 1, subdivisions: 8, kit: ${JSON.stringify(project.drums.kit)}, gain: ${project.drums.gain}, hits: ${JSON.stringify(project.drums.hits)} })],\n`
    : '';
  return `import { createProgression, ${project.voicing === 'smooth' ? 'voiceLead' : 'voiceChord'}, polyphony, timedStep, beats, ${project.instrument}, createSection, createArrangement, createTiming${project.drums.enabled ? ', createDrumTrack' : ''} } from './src/index.js';
import { playArrangement } from './src/arrangements/strudel.js';

const chords = createProgression(${JSON.stringify(project.tonic)}, ${JSON.stringify(project.degrees)}, { mode: ${JSON.stringify(project.mode)} });
const voicings = ${voicing};
const steps = voicings.map((pitches) => timedStep(polyphony(pitches), beats(${project.beatsPerChord})));
${bars * 4 > total ? `steps.push(timedStep(polyphony([]), beats(${bars * 4 - total})));\n` : ''}
const section = createSection({
  name: ${JSON.stringify(project.name)},
  bars: ${bars},
  tracks: [${project.instrument}({ steps })],
${drumCode}
});
const arrangement = createArrangement([{ section }], createTiming(${project.bpm}));
await playArrangement(arrangement);
`;
}
