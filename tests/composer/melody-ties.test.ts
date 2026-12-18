import { legacySections } from './legacy-fixtures.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleTiedMelodyProject,
  exampleWeightedMelodyProject,
} from '../../src/composer/example.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';

describe('melody ties', () => {
  it('joins a weighted chain into one attack and retains its following rest', () => {
    const project = exampleTiedMelodyProject;
    const steps =
      projectArrangement(project).entries[0].section.tracks[2].steps;
    expect(steps.map((step) => step.duration?.value)).toEqual([8, 8]);
    expect(steps.map((step) => step.pitches)).toEqual([
      [{ note: 'C', octave: 4 }],
      [],
    ]);
    expect(readProject(serializeProject(project))).toEqual(project);
  });
  it('keeps untied repeated pitches as separate attacks and never joins through padding', () => {
    const part = exampleTiedMelodyProject.sections[0];
    const project = parseProject({
      ...exampleTiedMelodyProject,
      sections: [
        {
          ...part,
          degrees: ['I'],
          beatsPerChord: 1.5,
          tracks: [
            { ...part.tracks[2], melodyTies: [false, true, false, false] },
          ],
        },
      ],
    });
    expect(
      projectArrangement(project).entries[0].section.tracks[0].steps.map(
        (step) => step.duration?.value,
      ),
    ).toEqual([0.5625, 0.1875, 0.75, 2.5]);
  });
  it('rejects ties on the first step, rests, different notes/octaves, or unmatched metadata', () => {
    const part = exampleTiedMelodyProject.sections[0];
    const track = part.tracks[2];
    for (const overrides of [
      { melodyTies: undefined },
      { melodyTies: [] },
      { melodyTies: [false, 'true', false, false] },
      { melodyTies: [true, true, true, false] },
      { melodyTies: [false, true, true, true] },
      {
        melody: [
          { note: 'C', octave: 4 },
          { note: 'D', octave: 4 },
          { note: 'C', octave: 4 },
          null,
        ],
      },
      {
        melody: [
          { note: 'C', octave: 4 },
          { note: 'C', octave: 5 },
          { note: 'C', octave: 4 },
          null,
        ],
      },
      {
        melody: [
          { note: 'C', octave: 4 },
          null,
          { note: 'C', octave: 4 },
          null,
        ],
      },
    ])
      expect(() =>
        parseProject({
          ...exampleTiedMelodyProject,
          sections: [
            { ...part, tracks: [{ ...track, muted: true, ...overrides }] },
          ],
        }),
      ).toThrow('tie');
  });
  it('migrates version-7 weights with ties disabled, preserving repeated attacks', () => {
    const project = parseProject({
      ...exampleWeightedMelodyProject,
      sections: legacySections(exampleWeightedMelodyProject),
      version: 7,
    });
    expect(project.version).toBe(12);
    expect(project.sections[0].tracks[2].melodyTies).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(projectArrangement(project)).toEqual(
      projectArrangement(exampleWeightedMelodyProject),
    );
  });
  it('generates the same tied events as preview', () => {
    const result = ts.transpileModule(projectCode(exampleTiedMelodyProject), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    });
    const body = result.outputText
      .replace(/^import .*;$/gm, '')
      .replace('await playArrangement(arrangement);', 'return arrangement;');
    expect(
      new Function(...Object.keys(composition), body)(
        ...Object.values(composition),
      ),
    ).toEqual(projectArrangement(exampleTiedMelodyProject));
  });
});
