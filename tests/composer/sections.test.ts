import { defaultComposerDrums } from '../../src/composer/lib/drums.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleProject,
  exampleSongProject,
} from '../../src/composer/example.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';
import { arrangementDurationInBeats } from '../../src/arrangements/lib/arrangement.js';

describe('composer song sections', () => {
  it('compiles ordered, repeated independent sections with correct total duration', () => {
    const project = parseProject(exampleSongProject);
    const arrangement = projectArrangement(project);
    expect(
      arrangement.entries.map((entry) => [
        entry.section.name,
        entry.section.bars,
        entry.repeat,
      ]),
    ).toEqual([
      ['Verse', 4, 2],
      ['Chorus', 2, 1],
    ]);
    expect(arrangementDurationInBeats(arrangement)).toBe(40);
    expect(arrangement.entries[1].section.tracks[1].steps[0].pitches).toEqual([
      { note: 'F', octave: 2 },
    ]);
    expect(readProject(serializeProject(project))).toEqual(project);
  });
  it('pads sections individually and preserves independent keys, sounds, mutes, and drums', () => {
    const section = {
      ...exampleProject.sections[0],
      drums: defaultComposerDrums(),
    };
    const project = parseProject({
      ...exampleProject,
      version: 10,
      playlist: [
        { section: 0, repeat: 1 },
        { section: 1, repeat: 3 },
      ],
      sections: [
        { ...section, name: 'Intro', degrees: ['I'], beatsPerChord: 1.5 },
        {
          ...section,
          name: 'Outro',
          tonic: 'Bb',
          degrees: ['i', 'V'],
          repeat: 3,
          tracks: [{ ...section.tracks[0], instrument: 'guitar', muted: true }],
          drums: { ...section.drums, enabled: true },
        },
      ],
    });
    const arrangement = projectArrangement(project);
    expect(arrangementDurationInBeats(arrangement)).toBe(28);
    expect(
      arrangement.entries[0].section.tracks[0].steps.at(-1)?.duration?.value,
    ).toBe(2.5);
    expect(arrangement.entries[0].section.drums).toHaveLength(0);
    expect(arrangement.entries[1].section.drums).toHaveLength(1);
    expect(arrangement.entries[1].section.tracks[0].muted).toBe(true);
    expect(arrangement.entries[1].section.tracks[0].instrument).toBe('guitar');
  });
  it('generates executable code with isolated track identifiers and safe names for every section', () => {
    const project = parseProject({
      ...exampleSongProject,
      name: 'Song "quoted"',
      sections: exampleSongProject.sections.map((section, index) => ({
        ...section,
        name: `Part ${index} " </script>`,
        tonic: index === 0 ? 'C' : 'Bb',
      })),
    });
    const source = projectCode(project);
    const result = ts.transpileModule(source, {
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
    const execute = new Function(...Object.keys(composition), body);
    expect(execute(...Object.values(composition))).toEqual(
      projectArrangement(project),
    );
  });
  it('migrates version-3 projects to one section without changing their musical recipe', () => {
    const part = exampleSongProject.sections[0];
    const legacy = {
      ...part,
      drums: defaultComposerDrums(),
      version: 3,
      name: 'Legacy song',
      bpm: 120,
    };
    const migrated = parseProject(legacy);
    expect(migrated.version).toBe(12);
    expect(migrated.sections).toEqual([
      { ...part, name: 'Legacy song', repeat: 1 },
    ]);
    expect(projectArrangement(migrated).entries).toHaveLength(1);
    expect(migrated.bpm).toBe(120);
  });
  it('snapshots duplicated sections and bounds song size and repeats', () => {
    const source = {
      ...exampleProject.sections[0],
      degrees: ['I'],
      tracks: [{ ...exampleProject.sections[0].tracks[0] }],
    };
    const project = parseProject({
      ...exampleProject,
      sections: [source, source],
    });
    source.degrees[0] = 'V';
    source.tracks[0].name = 'Changed';
    expect(project.sections[0].degrees).toEqual(['I']);
    expect(project.sections[0]).not.toBe(project.sections[1]);
    expect(project.sections[0].tracks).not.toBe(project.sections[1].tracks);
    expect(
      parseProject({
        ...exampleProject,
        sections: Array(16).fill({ ...exampleProject.sections[0], repeat: 16 }),
      }).sections,
    ).toHaveLength(16);
    for (const sections of [
      undefined,
      [],
      Array(17).fill(source),
      [null],
      [{ ...source, name: '' }],
      ...[0, 17, 1.5, Infinity, '2'].map((repeat) => [{ ...source, repeat }]),
      [{ ...source, drums: null }],
    ])
      expect(() => parseProject({ ...exampleProject, sections })).toThrow();
  });
  it('validates every section before accepting an import', () => {
    expect(() =>
      parseProject({
        ...exampleSongProject,
        sections: [
          exampleSongProject.sections[0],
          { ...exampleSongProject.sections[1], degrees: ['I', 'V13'] },
        ],
      }),
    ).toThrow('chord degree');
  });
});
