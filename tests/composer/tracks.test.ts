import { describe, expect, it } from 'vitest';
import { exampleProject, exampleBandProject } from './legacy-fixtures.js';
import {
  bassComposerTrack,
  parseComposerTrack,
} from '../../src/composer/lib/tracks.js';
import {
  parseProject,
  projectArrangement,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';
import { trackDurationInBeats } from '../../src/tracks/lib/track.js';

describe('composer pitched tracks', () => {
  it('combines chords, bass roots, and drums on the same phrase with bar padding', () => {
    const project = parseProject({
      ...exampleBandProject,
      beatsPerChord: 1.5,
      degrees: ['I', 'V', 'vi'],
    });
    const arrangement = projectArrangement(project);
    const section = arrangement.entries[0].section;
    expect(section.bars).toBe(2);
    expect(section.tracks).toHaveLength(2);
    expect(section.drums).toHaveLength(1);
    expect(
      section.tracks.map((track) =>
        trackDurationInBeats(track, arrangement.timing),
      ),
    ).toEqual([8, 8]);
    expect(section.tracks[1].steps.map((step) => step.pitches)).toEqual([
      [{ note: 'C', octave: 2 }],
      [{ note: 'G', octave: 2 }],
      [{ note: 'A', octave: 2 }],
      [],
    ]);
  });
  it('preserves independent names, instruments, voicings, gain, and mute through JSON', () => {
    const project = parseProject({
      ...exampleBandProject,
      tracks: [
        {
          ...exampleProject.tracks[0],
          name: 'Guitar',
          instrument: 'guitar',
          voicing: 'root',
          octave: 3,
          gain: 0.2,
          muted: true,
        },
        { ...bassComposerTrack(), name: 'Low roots', gain: 0.45 },
      ],
    });
    expect(readProject(serializeProject(project))).toEqual(project);
    const tracks = projectArrangement(project).entries[0].section.tracks;
    expect(
      tracks.map(({ name, instrument, gain, muted }) => ({
        name,
        instrument,
        gain,
        muted,
      })),
    ).toEqual([
      { name: 'Guitar', instrument: 'guitar', gain: 0.2, muted: true },
      { name: 'Low roots', instrument: 'bass', gain: 0.45, muted: false },
    ]);
    expect(tracks[0].steps[0].pitches).toHaveLength(3);
  });
  it('migrates version-2 settings and drums into one equivalent pitched track', () => {
    const track = exampleProject.tracks[0];
    const legacy = {
      ...exampleBandProject,
      version: 2,
      tracks: undefined,
      instrument: track.instrument,
      spacing: track.spacing,
      octave: track.octave,
      voicing: track.voicing,
    };
    const migrated = parseProject(legacy);
    expect(migrated.sections[0].tracks).toEqual([track]);
    expect(migrated.sections[0].drums).toEqual(exampleBandProject.drums);
    expect(projectArrangement(migrated)).toEqual(
      projectArrangement(
        parseProject({ ...exampleBandProject, tracks: [track] }),
      ),
    );
  });
  it('snapshots caller-owned tracks and supports eight tracks', () => {
    const track = { ...bassComposerTrack() };
    const tracks = Array.from({ length: 8 }, () => ({ ...track }));
    const project = parseProject({ ...exampleProject, tracks });
    tracks[0].name = 'Changed';
    tracks.pop();
    expect(project.sections[0].tracks).toHaveLength(8);
    expect(project.sections[0].tracks[0].name).toBe('Bass');
  });
  it('rejects missing or malformed tracks even when muted', () => {
    for (const tracks of [
      undefined,
      [],
      Array(9).fill(bassComposerTrack()),
      [null],
      [false],
    ])
      expect(() => parseProject({ ...exampleProject, tracks })).toThrow();
    for (const overrides of [
      { name: '' },
      { name: 'x'.repeat(81) },
      { instrument: 'unknown' },
      { spacing: 'unknown' },
      { voicing: 'unknown' },
      { octave: 1 },
      { octave: 6 },
      { octave: 2.5 },
      { gain: -1 },
      { gain: Infinity },
      { gain: 1.01 },
      { muted: 'true' },
    ]) {
      const track = { ...bassComposerTrack(), ...overrides };
      expect(() => parseComposerTrack(track)).toThrow();
      expect(() =>
        parseProject({ ...exampleProject, tracks: [track] }),
      ).toThrow();
    }
  });
  it('validates smooth voice counts in every track, while bass supports mixed chords', () => {
    const project = {
      ...exampleProject,
      degrees: ['I', 'V7'],
      tracks: [bassComposerTrack()],
    };
    expect(parseProject(project).sections[0].tracks[0].voicing).toBe('bass');
    expect(() =>
      parseProject({
        ...project,
        tracks: [
          bassComposerTrack(),
          { ...exampleProject.tracks[0], muted: true },
        ],
      }),
    ).toThrow('equal voice counts');
  });
});
