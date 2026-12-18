import {
  columnPlan,
  defaultLanes,
  parseClips,
  parseLanes,
  sectionEntry,
  type Lane,
  type PlaylistEntry,
} from './lanes.js';
export type { PlaylistEntry } from './lanes.js';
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

export interface ComposerSection {
  readonly name: string;
  readonly repeat: number;
  readonly tracks: readonly ComposerTrack[];
  readonly drums: ComposerDrums;
  readonly tonic: NoteInput;
  readonly mode: ProgressionMode;
  readonly degrees: readonly Degree[];
  readonly beatsPerChord: number;
}
export interface DrumPattern {
  readonly name: string;
  readonly drums: ComposerDrums;
}
export interface ComposerProject {
  readonly version: 11;
  readonly lanes: readonly Lane[];
  readonly drumPatterns: readonly DrumPattern[];
  readonly playlist: readonly PlaylistEntry[];
  readonly name: string;
  readonly bpm: number;
  readonly sections: readonly ComposerSection[];
}
export const maxComposerSections = 16;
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
  if (data.version === 1 || data.version === 2)
    return [
      parseComposerTrack({
        name: data.instrument,
        instrument: data.instrument,
        spacing: data.spacing,
        octave: data.octave,
        voicing: data.voicing,
        gain: 0.3,
        muted: false,
        rhythm: [true],
        melody: [{ note: 'C', octave: 4 }],
        melodyWeights: [1],
        melodyTies: [false],
      }),
    ];
  if (
    !Array.isArray(data.tracks) ||
    data.tracks.length < 1 ||
    data.tracks.length > maxComposerTracks
  )
    throw new RangeError(`Use 1–${maxComposerTracks} pitched tracks.`);
  return data.tracks.map((track) => {
    if (data.version === 3 || data.version === 4 || data.version === 5) {
      if (typeof track !== 'object' || track === null || Array.isArray(track))
        throw new RangeError('Track must be an object.');
      return parseComposerTrack({
        ...track,
        rhythm: data.version === 5 ? track.rhythm : [true],
        melody: [{ note: 'C', octave: 4 }],
        melodyWeights: [1],
        melodyTies: [false],
      });
    }
    if (data.version === 6) {
      if (
        typeof track !== 'object' ||
        track === null ||
        !Array.isArray(track.melody)
      )
        throw new RangeError('Invalid legacy melody.');
      return parseComposerTrack({
        ...track,
        melodyWeights: track.melody.map(() => 1),
        melodyTies: track.melody.map(() => false),
      });
    }
    if (data.version === 7) {
      if (
        typeof track !== 'object' ||
        track === null ||
        !Array.isArray(track.melody)
      )
        throw new RangeError('Invalid legacy melody.');
      return parseComposerTrack({
        ...track,
        melodyTies: track.melody.map(() => false),
      });
    }
    return parseComposerTrack(track);
  });
}

/** Validates a detached song part; every part can have its own musical settings. */
export function parseComposerSection(value: unknown): ComposerSection {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Section must be an object.');
  const data = value as Record<string, unknown>;
  if (
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    data.name.length > 80
  )
    throw new RangeError('Section name must contain 1–80 characters.');
  if (
    !Array.isArray(data.degrees) ||
    data.degrees.length < 1 ||
    data.degrees.length > 16
  )
    throw new RangeError('Use 1–16 chord degrees per section.');
  const repeat = number(data.repeat, 1, 16, 'Section repeats');
  if (!Number.isInteger(repeat))
    throw new RangeError('Section repeats must be an integer.');
  const section: ComposerSection = {
    name: data.name.trim(),
    repeat,
    tracks: parseTracks({ ...data, version: 8 }),
    drums: parseComposerDrums(data.drums),
    tonic: choice(data.tonic, projectTonics, 'tonic'),
    mode: choice(data.mode, projectModes, 'scale'),
    degrees: data.degrees.map((degree) =>
      choice(degree, projectDegrees, 'chord degree'),
    ),
    beatsPerChord: number(data.beatsPerChord, 0.25, 16, 'Beats per chord'),
  };
  normalizeNote(section.tonic);
  composerSection(section);
  return section;
}
/** Validates imports and migrates older single-phrase projects into one section. */
export function parseProject(value: unknown): ComposerProject {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Project must be a JSON object.');
  const data = value as Record<string, unknown>;
  if (![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].includes(data.version as number))
    throw new RangeError('This editor supports project versions 1–11.');
  if (
    typeof data.name !== 'string' ||
    !data.name.trim() ||
    data.name.length > 80
  )
    throw new RangeError('Project name must contain 1–80 characters.');
  const sections =
    data.version === 4 ||
    data.version === 5 ||
    data.version === 6 ||
    data.version === 7 ||
    data.version === 8 ||
    data.version === 9 ||
    data.version === 10 ||
    data.version === 11
      ? data.sections
      : [
          {
            ...data,
            repeat: 1,
            tracks: parseTracks(data),
            drums: data.version === 1 ? defaultComposerDrums() : data.drums,
          },
        ];
  if (
    !Array.isArray(sections) ||
    sections.length < 1 ||
    sections.length > maxComposerSections
  )
    throw new RangeError(`Use 1–${maxComposerSections} sections.`);
  const library = sections.map((section) => {
    if (
      (data.version === 4 ||
        data.version === 5 ||
        data.version === 6 ||
        data.version === 7) &&
      typeof section === 'object' &&
      section !== null &&
      !Array.isArray(section)
    )
      return parseComposerSection({
        ...section,
        tracks: parseTracks({ ...section, version: data.version }),
      });
    return parseComposerSection(section);
  });
  const patterns =
    data.version === 10 || data.version === 11 ? data.drumPatterns : [];
  if (!Array.isArray(patterns))
    throw new RangeError('Expected a drum pattern library.');
  const drumPatterns = patterns.map((pattern: unknown): DrumPattern => {
    if (
      !pattern ||
      typeof pattern !== 'object' ||
      !('name' in pattern) ||
      typeof pattern.name !== 'string' ||
      !pattern.name.trim() ||
      pattern.name.length > 80 ||
      !('drums' in pattern)
    )
      throw new RangeError('Each drum pattern needs a name and drum settings.');
    const drums = parseComposerDrums(pattern.drums);
    if (!drums.enabled)
      throw new RangeError('Library drum patterns must be enabled.');
    return { name: pattern.name.trim(), drums };
  });
  const entries =
    data.version === 9 || data.version === 10 || data.version === 11
      ? data.playlist
      : library.map(({ repeat }, section) => ({ section, repeat }));
  if (!Array.isArray(entries)) throw new RangeError('Expected a playlist.');
  const lanes = data.version === 11 ? parseLanes(data.lanes) : defaultLanes();
  const playlist = entries.map((entry: unknown): PlaylistEntry => {
    if (!entry || typeof entry !== 'object' || !('repeat' in entry))
      throw new RangeError('Invalid playlist entry.');
    const repeat = number(entry.repeat, 1, 16, 'Playlist repeats');
    if (!Number.isInteger(repeat))
      throw new RangeError('Playlist repeats must be integers.');
    if (data.version === 11 && 'clips' in entry)
      return {
        repeat,
        clips: parseClips(entry.clips, lanes, library, drumPatterns.length),
      };
    if (!('section' in entry))
      throw new RangeError('Expected a section reference.');
    const section = number(
      entry.section,
      0,
      library.length - 1,
      'Section index',
    );
    if (!Number.isInteger(section))
      throw new RangeError('Section index must be an integer.');
    const pattern = 'drumPattern' in entry ? entry.drumPattern : undefined;
    if (
      pattern != null &&
      (typeof pattern !== 'number' ||
        !Number.isInteger(pattern) ||
        !drumPatterns[pattern])
    )
      throw new RangeError('Invalid drum pattern reference.');
    const legacy = sectionEntry(section, repeat, pattern);
    return {
      repeat,
      clips: parseClips(legacy.clips, lanes, library, drumPatterns.length),
    };
  });
  return {
    version: 11,
    lanes,
    drumPatterns,
    name: data.name.trim(),
    bpm: number(data.bpm, 40, 240, 'Tempo'),
    sections: library,
    playlist,
  };
}
export function composerSection(section: ComposerSection) {
  const chords = createProgression(section.tonic, section.degrees, {
    mode: section.mode,
  });
  const bars = Math.ceil((section.degrees.length * section.beatsPerChord) / 4);
  return createSection({
    name: section.name,
    bars,
    tracks: section.tracks.map((track) =>
      composerTrack(track, chords, section.beatsPerChord, bars),
    ),
    drums: section.drums.enabled ? [composerDrumTrack(section.drums)] : [],
  });
}
/** Section order and repeats compile directly to the existing pure arrangement. */
export function projectArrangement(project: ComposerProject) {
  const parts = project.sections.map(composerSection);
  return createArrangement(
    project.playlist.map((entry) => {
      const { name, bars, instruments, drums } = columnPlan(project, entry);
      return {
        repeat: entry.repeat,
        section: createSection({
          name,
          bars,
          tracks: instruments.flatMap(({ section, track }) =>
            track === undefined
              ? parts[section].tracks
              : [parts[section].tracks[track]],
          ),
          drums: drums.flatMap((clip) =>
            'pattern' in clip
              ? [composerDrumTrack(project.drumPatterns[clip.pattern].drums)]
              : parts[clip.section].drums,
          ),
        }),
      };
    }),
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
  if (!project.playlist.length)
    return '// Add a section to the playlist to generate playback code.';
  const trackCode = (drums: ComposerDrums) =>
    `createDrumTrack({ name: 'Drums', bars: 1, subdivisions: 8, kit: ${JSON.stringify(drums.kit)}, gain: ${drums.gain}, hits: ${JSON.stringify(drums.hits)} })`;
  const definitions = project.sections.map((section, index) => {
    const total = section.degrees.length * section.beatsPerChord;
    const bars = Math.ceil(total / 4);
    const drumCode = section.drums.enabled
      ? `  drums: [${trackCode(section.drums)}],\n`
      : '';
    return `const section${index} = (() => {
const chords = createProgression(${JSON.stringify(section.tonic)}, ${JSON.stringify(section.degrees)}, { mode: ${JSON.stringify(section.mode)} });
${section.tracks.map((track, trackIndex) => composerTrackCode(track, trackIndex, section.beatsPerChord, bars * 4 - total)).join('\n')}
return createSection({
  name: ${JSON.stringify(section.name)},
  bars: ${bars},
  tracks: [${section.tracks.map((_, trackIndex) => `track${trackIndex}`).join(', ')}],
${drumCode}});
})();`;
  });
  return `import { createProgression, voiceLead, voiceChord, polyphony, timedStep, beats, bass, guitar, piano, createSection, createArrangement, createTiming, createDrumTrack, type Pitch } from './src/index.js';
import { playArrangement } from './src/arrangements/strudel.js';

const projectName = ${JSON.stringify(project.name)};
${definitions.join('\n\n')}
const arrangement = createArrangement([
${project.playlist
  .map((entry) => {
    const { name, bars, instruments, drums } = columnPlan(project, entry);
    const tracks = instruments.map(({ section, track }) =>
      track === undefined
        ? `...section${section}.tracks`
        : `section${section}.tracks[${track}]`,
    );
    const beats = drums.map((clip) =>
      'pattern' in clip
        ? trackCode(project.drumPatterns[clip.pattern].drums)
        : `...section${clip.section}.drums`,
    );
    return `  { section: createSection({ name: ${JSON.stringify(name)}, bars: ${bars}, tracks: [${tracks.join(', ')}], drums: [${beats.join(', ')}] }), repeat: ${entry.repeat} },`;
  })
  .join('\n')}
], createTiming(${project.bpm}));
await playArrangement(arrangement);
`;
}

/** Audition a single part even when muted in the mix. */
export function instrumentPreview(
  project: ComposerProject,
  section: number,
  track: number,
) {
  const part = composerSection(project.sections[section]);
  const source = part.tracks[track];
  return createArrangement(
    [
      {
        section: createSection({
          name: source.name,
          bars: part.bars,
          tracks: [{ ...source, muted: false }],
        }),
      },
    ],
    createTiming(project.bpm),
  );
}
