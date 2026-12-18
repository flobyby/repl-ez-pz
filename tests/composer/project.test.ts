import {
  exampleChordLengths,
  exampleChordRest,
  exampleFixedMelody,
} from '../../src/composer/example.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleBandProject,
  exampleDrumProject,
  exampleProject,
} from './legacy-fixtures.js';
import {
  parseProject,
  readProject,
  serializeProject,
  projectArrangement,
  projectCode,
} from '../../src/composer/lib/project.js';
import { arrangementDurationInBeats } from '../../src/arrangements/lib/arrangement.js';

describe('composer projects', () => {
  it('round-trips portable JSON without sharing caller-owned chord arrays', () => {
    const source = {
      ...exampleProject,
      degrees: ['ii7', 'V7', 'Imaj7'],
      tonic: 'Bb',
      tracks: [{ ...exampleProject.tracks[0], spacing: 'drop2' }],
    };
    const project = parseProject(source);
    expect(readProject(serializeProject(project))).toEqual(project);
    source.degrees[0] = 'I';
    expect(project.sections[0].degrees[0]).toBe('ii7');
    expect(project.sections[0].tonic).toBe('Bb');
  });
  it('compiles the project to the existing pure arrangement model with bar padding', () => {
    const project = parseProject({
      ...exampleProject,
      degrees: ['I', 'V', 'IV'],
      beatsPerChord: 1.5,
    });
    const arrangement = projectArrangement(project);
    expect(arrangementDurationInBeats(arrangement)).toBe(8);
    const track = arrangement.entries[0].section.tracks[0];
    expect(track.instrument).toBe('piano');
    expect(track.steps.map((step) => step.duration?.value)).toEqual([
      1.5, 1.5, 1.5, 3.5,
    ]);
    expect(track.steps.at(-1)?.pitches).toEqual([]);
  });
  it('generates valid TypeScript that executes to the same arrangement as the preview', () => {
    for (const project of [
      exampleChordLengths,
      exampleChordRest,
      exampleFixedMelody,
      exampleProject,
      exampleDrumProject,
      exampleBandProject,
      parseProject({
        ...exampleProject,
        degrees: ['I', 'bVIImaj9', 'ii9', 'V7'],
      }),
      parseProject({
        ...exampleProject,
        name: 'Quotes " and </script>',
        tracks: [
          {
            ...exampleProject.tracks[0],
            name: 'Guitar "lead"',
            voicing: 'root',
            instrument: 'guitar',
            spacing: 'drop2',
            gain: 0.4,
            muted: true,
          },
        ],
        degrees: ['I', 'V7', 'i7'],
        drums: { ...exampleDrumProject.drums, kit: '909', gain: 0.4 },
        beatsPerChord: 1.5,
      }),
    ].map(parseProject)) {
      const source = projectCode(project);
      const transpiled = ts.transpileModule(source, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
        reportDiagnostics: true,
      });
      expect(transpiled.diagnostics).toEqual([]);
      const body = transpiled.outputText
        .replace(/^import .*;$/gm, '')
        .replace('await playArrangement(arrangement);', 'return arrangement;');
      const execute = new Function(...Object.keys(composition), body);
      expect(execute(...Object.values(composition))).toEqual(
        projectArrangement(project),
      );
      expect(source).toContain(JSON.stringify(project.name));
      expect(source).toContain(`createTiming(${project.bpm})`);
    }
  });
  it('rejects invalid imports and unsupported versions before replacing a project', () => {
    for (const data of [
      null,
      [],
      { ...exampleProject, version: 12 },
      { ...exampleProject, tonic: 'H' },
      { ...exampleProject, degrees: ['garbage'] },
      { ...exampleProject, degrees: [] },
      { ...exampleProject, degrees: Array(17).fill('I') },
      { ...exampleProject, bpm: 0 },
      {
        ...exampleProject,
        tracks: [{ ...exampleProject.tracks[0], octave: 2.5 }],
      },
      { ...exampleProject, beatsPerChord: Infinity },
      {
        ...exampleProject,
        tracks: [{ ...exampleProject.tracks[0], instrument: 'unknown' }],
      },
    ])
      expect(() => parseProject(data)).toThrow();
    expect(() => readProject('{')).toThrow();
    expect(() => readProject(' '.repeat(100_001))).toThrow();
  });
  it('allows mixed chord sizes with smooth and root voicings', () => {
    expect(() =>
      parseProject({ ...exampleProject, degrees: ['I', 'V7', 'ii9'] }),
    ).not.toThrow();
    expect(
      parseProject({
        ...exampleProject,
        degrees: ['I', 'V7'],
        tracks: [{ ...exampleProject.tracks[0], voicing: 'root' }],
      }).sections[0].degrees,
    ).toEqual(['I', 'V7']);
  });
});
