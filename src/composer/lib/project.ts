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
import {
  parseComposerTrack,
  composerTrack,
  composerTrackCode,
  maxComposerTracks,
  type ComposerTrack,
} from './tracks.js';
export { projectInstruments } from './tracks.js';
import { createTiming } from '../../timing/lib/timing.js';
import { createSection } from '../../sections/lib/section.js';
import { createArrangement } from '../../arrangements/lib/arrangement.js';

export interface ComposerProject {
  readonly version: 3;
  readonly tracks: readonly ComposerTrack[];
  readonly drums: ComposerDrums;
  readonly name: string;
  readonly tonic: NoteInput;
  readonly mode: ProgressionMode;
  readonly degrees: readonly Degree[];
  readonly bpm: number;
  readonly beatsPerChord: number;
}
export const projectModes = [
  'major',
  'minor',
  'harmonicMinor',
  'melodicMinor',
] as const;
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

function parseTracks(data: Record<string, unknown>): readonly ComposerTrack[] {
  if (data.version !== 3)
    return [
      parseComposerTrack({
        name: data.instrument,
        instrument: data.instrument,
        spacing: data.spacing,
        octave: data.octave,
        voicing: data.voicing,
        gain: 0.3,
        muted: false,
      }),
    ];
  if (
    !Array.isArray(data.tracks) ||
    data.tracks.length < 1 ||
    data.tracks.length > maxComposerTracks
  )
    throw new RangeError(`Use 1–${maxComposerTracks} pitched tracks.`);
  return data.tracks.map(parseComposerTrack);
}

/** Validates imported data and creates a detached, versioned project. */
export function parseProject(value: unknown): ComposerProject {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Project must be a JSON object.');
  const data = value as Record<string, unknown>;
  if (data.version !== 1 && data.version !== 2 && data.version !== 3)
    throw new RangeError('This editor supports project versions 1, 2, and 3.');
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
    version: 3,
    tracks: parseTracks(data),
    drums: parseComposerDrums(
      data.version === 1 ? defaultComposerDrums() : data.drums,
    ),
    name: data.name.trim(),
    tonic: choice(data.tonic, projectTonics, 'tonic'),
    mode: choice(data.mode, projectModes, 'scale'),
    degrees,
    bpm: number(data.bpm, 40, 240, 'Tempo'),
    beatsPerChord: number(data.beatsPerChord, 0.25, 16, 'Beats per chord'),
  };
  normalizeNote(project.tonic);
  projectArrangement(project);
  return project;
}

/** The preview and code generator share this exact musical recipe. */
export function projectArrangement(project: ComposerProject) {
  const chords = createProgression(project.tonic, project.degrees, {
    mode: project.mode,
  });
  const bars = Math.ceil((project.degrees.length * project.beatsPerChord) / 4);
  return createArrangement(
    [
      {
        section: createSection({
          name: project.name,
          bars,
          tracks: project.tracks.map((track) =>
            composerTrack(track, chords, project.beatsPerChord, bars),
          ),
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
  const total = project.degrees.length * project.beatsPerChord;
  const bars = Math.ceil(total / 4);
  const drumCode = project.drums.enabled
    ? `  drums: [createDrumTrack({ name: 'Drums', bars: 1, subdivisions: 8, kit: ${JSON.stringify(project.drums.kit)}, gain: ${project.drums.gain}, hits: ${JSON.stringify(project.drums.hits)} })],\n`
    : '';
  return `import { createProgression, voiceLead, voiceChord, polyphony, timedStep, beats, bass, guitar, piano, createSection, createArrangement, createTiming${project.drums.enabled ? ', createDrumTrack' : ''} } from './src/index.js';
import { playArrangement } from './src/arrangements/strudel.js';

const chords = createProgression(${JSON.stringify(project.tonic)}, ${JSON.stringify(project.degrees)}, { mode: ${JSON.stringify(project.mode)} });
${project.tracks.map((track, index) => composerTrackCode(track, index, project.beatsPerChord, bars * 4 - total)).join('\n')}
const section = createSection({
  name: ${JSON.stringify(project.name)},
  bars: ${bars},
  tracks: [${project.tracks.map((_, index) => `track${index}`).join(', ')}],
${drumCode}
});
const arrangement = createArrangement([{ section }], createTiming(${project.bpm}));
await playArrangement(arrangement);
`;
}
