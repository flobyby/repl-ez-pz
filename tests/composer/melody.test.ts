import { legacySections } from './legacy-fixtures.js';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import * as composition from '../../src/index.js';
import {
  exampleMelodyProject,
  exampleProject,
  exampleRhythmProject,
} from '../../src/composer/example.js';
import {
  parseProject,
  projectArrangement,
  projectCode,
  serializeProject,
  readProject,
} from '../../src/composer/lib/project.js';
import { parseMelody } from '../../src/composer/lib/tracks.js';
import { trackDurationInBeats } from '../../src/tracks/lib/track.js';

describe('independent melody tracks', () => {
  it('plays a fixed note/rest phrase over chords and bass on the shared clock', () => {
    const arrangement = projectArrangement(exampleMelodyProject);
    const [chords, bass, melody] = arrangement.entries[0].section.tracks;
    expect(melody.steps.map((step) => step.pitches)).toEqual([
      [{ note: 'C', octave: 4 }],
      [{ note: 'E', octave: 4 }],
      [{ note: 'G', octave: 4 }],
      [],
    ]);
    expect(melody.steps.map((step) => step.duration?.value)).toEqual([
      4, 4, 4, 4,
    ]);
    expect(
      [chords, bass, melody].map((track) =>
        trackDurationInBeats(track, arrangement.timing),
      ),
    ).toEqual([16, 16, 16]);
    expect(readProject(serializeProject(exampleMelodyProject))).toEqual(
      exampleMelodyProject,
    );
    const changed = parseProject({
      ...exampleMelodyProject,
      sections: exampleMelodyProject.sections.map((section) => ({
        ...section,
        tonic: 'Bb',
      })),
    });
    expect(
      projectArrangement(changed).entries[0].section.tracks[2].steps,
    ).toEqual(melody.steps);
  });
  it('normalizes flat notes, supports silence, and pads only the section end', () => {
    const section = exampleMelodyProject.sections[0];
    const project = parseProject({
      ...exampleProject,
      sections: [
        {
          ...section,
          degrees: ['I'],
          beatsPerChord: 1.5,
          tracks: [
            {
              ...section.tracks[2],
              melodyWeights: [1, 1, 1],
              melodyTies: [false, false, false],
              melody: [
                { note: 'Bb', octave: 6 },
                null,
                { note: 'D', octave: 3 },
              ],
            },
          ],
        },
      ],
    });
    const track = projectArrangement(project).entries[0].section.tracks[0];
    expect(track.steps.map((step) => step.duration?.value)).toEqual([
      0.5, 0.5, 0.5, 2.5,
    ]);
    expect(track.steps[0].pitches).toEqual([{ note: 'A#', octave: 6 }]);
    const silent = parseProject({
      ...project,
      sections: [
        {
          ...project.sections[0],
          tracks: [
            {
              ...project.sections[0].tracks[0],
              melody: [null, null],
              melodyWeights: [1, 1],
              melodyTies: [false, false],
            },
          ],
        },
      ],
    });
    expect(
      projectArrangement(silent).entries[0].section.tracks[0].steps.every(
        (step) => step.pitches.length === 0,
      ),
    ).toBe(true);
  });
  it('migrates version-5 rhythms without altering existing playback', () => {
    const legacy = {
      ...exampleRhythmProject,
      sections: legacySections(exampleRhythmProject),
      version: 5,
    };
    const migrated = parseProject(legacy);
    expect(migrated.version).toBe(12);
    expect(migrated.sections[0].tracks[1].rhythm).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(projectArrangement(migrated)).toEqual(
      projectArrangement(exampleRhythmProject),
    );
    expect(migrated.sections[0].tracks[0].melody).toEqual([
      { note: 'C', octave: 4 },
    ]);
  });
  it('snapshots pitches and rejects missing or malformed melodies even in inactive modes', () => {
    const source = [{ note: 'C', octave: 4 }];
    const melody = parseMelody(source);
    source[0].note = 'D';
    expect(melody[0]?.note).toBe('C');
    expect(parseMelody(Array(32).fill(null))).toHaveLength(32);
    const section = exampleProject.sections[0];
    for (const melody of [
      undefined,
      [],
      Array(33).fill(null),
      [undefined],
      [true],
      [{ note: 'H', octave: 4 }],
      [{ note: 'C', octave: 7 }],
      [{ note: 'C', octave: 1 }],
      [{ note: 'C', octave: 4.5 }],
      [{ note: 'C' }],
    ]) {
      expect(() => parseMelody(melody)).toThrow();
      expect(() =>
        parseProject({
          ...exampleProject,
          sections: [
            {
              ...section,
              tracks: [{ ...section.tracks[0], muted: true, melody }],
            },
          ],
        }),
      ).toThrow();
    }
  });
  it('generates the same melody arrangement as preview, including independent pitches and rests', () => {
    const result = ts.transpileModule(projectCode(exampleMelodyProject), {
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
    ).toEqual(projectArrangement(exampleMelodyProject));
  });
});
