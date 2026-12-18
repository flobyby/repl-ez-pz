import { legacySections } from './legacy-fixtures.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleRhythmProject,
  exampleProject,
} from '../../src/composer/example.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  serializeProject,
  readProject,
} from '../../src/composer/lib/project.js';
import { trackDurationInBeats } from '../../src/tracks/lib/track.js';

describe('independent pitched rhythms', () => {
  it('plays sustained chords alongside offbeat bass with equal phrase lengths', () => {
    const arrangement = projectArrangement(exampleRhythmProject);
    const [chords, bass] = arrangement.entries[0].section.tracks;
    expect(chords.steps).toHaveLength(4);
    expect(bass.steps).toHaveLength(16);
    expect(bass.steps.slice(0, 4).map((step) => step.pitches)).toEqual([
      [],
      [{ note: 'C', octave: 2 }],
      [],
      [{ note: 'C', octave: 2 }],
    ]);
    expect(bass.steps.map((step) => step.duration?.value)).toEqual(
      Array(16).fill(1),
    );
    expect(trackDurationInBeats(chords, arrangement.timing)).toBe(16);
    expect(trackDurationInBeats(bass, arrangement.timing)).toBe(16);
    expect(readProject(serializeProject(exampleRhythmProject))).toEqual(
      exampleRhythmProject,
    );
  });
  it('supports fractional subdivisions and all-rest patterns without changing bar padding', () => {
    const section = exampleProject.sections[0];
    const project = parseProject({
      ...exampleProject,
      sections: [
        {
          ...section,
          degrees: ['I'],
          beatsPerChord: 1.5,
          tracks: [
            { ...section.tracks[0], rhythm: [true, false, true] },
            { ...section.tracks[0], rhythm: [false, false] },
          ],
        },
      ],
    });
    const arrangement = projectArrangement(project);
    const [first, silent] = arrangement.entries[0].section.tracks;
    expect(first.steps.map((step) => step.duration?.value)).toEqual([
      0.5, 0.5, 0.5, 2.5,
    ]);
    expect(silent.steps.every((step) => step.pitches.length === 0)).toBe(true);
    expect(trackDurationInBeats(first, arrangement.timing)).toBe(4);
    expect(trackDurationInBeats(silent, arrangement.timing)).toBe(4);
  });
  it('migrates version-4 tracks to sustained notes and keeps library-song compatibility', () => {
    const legacy = {
      ...exampleRhythmProject,
      sections: legacySections(exampleRhythmProject),
      version: 4,
    };
    const migrated = parseProject(legacy);
    expect(migrated.version).toBe(12);
    expect(
      migrated.sections[0].tracks.every(
        (track) => track.rhythm.length === 1 && track.rhythm[0],
      ),
    ).toBe(true);
    expect(
      projectArrangement(migrated).entries[0].section.tracks[1].steps,
    ).toHaveLength(4);
  });
  it('validates and snapshots rhythms for every track including muted ones', () => {
    const section = exampleProject.sections[0];
    const rhythm = [true, false];
    const project = parseProject({
      ...exampleProject,
      sections: [{ ...section, tracks: [{ ...section.tracks[0], rhythm }] }],
    });
    rhythm[0] = false;
    expect(project.sections[0].tracks[0].rhythm).toEqual([true, false]);
    for (const rhythm of [
      undefined,
      null,
      [],
      Array(17).fill(true),
      [1],
      ['true'],
      [null],
    ])
      expect(() =>
        parseProject({
          ...exampleProject,
          sections: [
            {
              ...section,
              tracks: [{ ...section.tracks[0], muted: true, rhythm }],
            },
          ],
        }),
      ).toThrow('rhythm');
  });
  it('generates the exact rhythm, rests, and padding used by preview', () => {
    const result = ts.transpileModule(projectCode(exampleRhythmProject), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
      reportDiagnostics: true,
    });
    expect(result.diagnostics).toEqual([]);
    const body = result.outputText
      .replace(/^import .*;$/gm, '')
      .replace('await playArrangement(arrangement);', 'return arrangement;');
    expect(
      new Function(...Object.keys(composition), body)(
        ...Object.values(composition),
      ),
    ).toEqual(projectArrangement(exampleRhythmProject));
  });
});
