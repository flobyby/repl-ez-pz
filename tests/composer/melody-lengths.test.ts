import { legacySections } from './legacy-fixtures.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleWeightedMelodyProject,
  exampleMelodyProject,
} from '../../src/composer/example.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  serializeProject,
  readProject,
} from '../../src/composer/lib/project.js';
import { trackDurationInBeats } from '../../src/tracks/lib/track.js';

describe('variable melody lengths', () => {
  it('allocates durations proportionally for notes and rests while retaining the phrase length', () => {
    const arrangement = projectArrangement(exampleWeightedMelodyProject);
    const melody = arrangement.entries[0].section.tracks[2];
    expect(melody.steps.map((step) => step.duration?.value)).toEqual([
      2, 4, 2, 8,
    ]);
    expect(melody.steps[3].pitches).toEqual([]);
    expect(trackDurationInBeats(melody, arrangement.timing)).toBe(16);
    expect(readProject(serializeProject(exampleWeightedMelodyProject))).toEqual(
      exampleWeightedMelodyProject,
    );
  });
  it('migrates equal-slot version-6 melodies without changing playback', () => {
    const migrated = parseProject({
      ...exampleMelodyProject,
      sections: legacySections(exampleMelodyProject),
      version: 6,
    });
    expect(migrated.version).toBe(12);
    expect(migrated.sections[0].tracks[2].melodyWeights).toEqual([1, 1, 1, 1]);
    expect(projectArrangement(migrated)).toEqual(
      projectArrangement(exampleMelodyProject),
    );
  });
  it('keeps bar padding separate and scales weights with phrase duration', () => {
    const part = exampleWeightedMelodyProject.sections[0];
    const project = parseProject({
      ...exampleWeightedMelodyProject,
      sections: [{ ...part, degrees: ['I'], beatsPerChord: 2 }],
    });
    const steps =
      projectArrangement(project).entries[0].section.tracks[2].steps;
    expect(steps.map((step) => step.duration?.value)).toEqual([
      0.25, 0.5, 0.25, 1, 2,
    ]);
  });
  it('validates matched finite positive weights and snapshots arrays', () => {
    const part = exampleMelodyProject.sections[0];
    const weights = [1, 2, 1, 4];
    const project = parseProject({
      ...exampleMelodyProject,
      sections: [
        { ...part, tracks: [{ ...part.tracks[2], melodyWeights: weights }] },
      ],
    });
    weights[0] = 8;
    expect(project.sections[0].tracks[0].melodyWeights[0]).toBe(1);
    for (const melodyWeights of [
      undefined,
      [],
      [1],
      [0, 1, 1, 1],
      [Infinity, 1, 1, 1],
      [17, 1, 1, 1],
      ['1', 1, 1, 1],
      [0.1, 1, 1, 1],
    ])
      expect(() =>
        parseProject({
          ...exampleMelodyProject,
          sections: [
            { ...part, tracks: [{ ...part.tracks[2], melodyWeights }] },
          ],
        }),
      ).toThrow('weight');
  });
  it('executes generated code to the same weighted arrangement', () => {
    const result = ts.transpileModule(
      projectCode(exampleWeightedMelodyProject),
      {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
      },
    );
    const body = result.outputText
      .replace(/^import .*;$/gm, '')
      .replace('await playArrangement(arrangement);', 'return arrangement;');
    expect(
      new Function(...Object.keys(composition), body)(
        ...Object.values(composition),
      ),
    ).toEqual(projectArrangement(exampleWeightedMelodyProject));
  });
});
