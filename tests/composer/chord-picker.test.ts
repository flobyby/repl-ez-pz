import { expect, it } from 'vitest';
import {
  chordNoteNames,
  chordPicker,
  projectDegrees,
} from '../../src/composer/lib/chord-picker.js';
import {
  projectTonics,
  projectModes,
  projectArrangement,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';
import { createProgression } from '../../src/progressions/lib/progression.js';
import { exampleNinthProgression } from '../../src/progressions/example.js';
import { exampleMixedChords } from '../../src/composer/example.js';

it('spells flat and sharp roots and preserves their degree through edits', () => {
  const picker = chordPicker('C', 'major');
  expect(picker.choice('bVIImaj9')).toEqual({
    letter: 'B',
    accidental: 'b',
    quality: 'major9',
  });
  expect(
    picker.degree({ letter: 'F', accidental: '#', quality: 'minor9' }),
  ).toBe('#iv9');
  expect(chordPicker('Bb', 'major').choice('I')).toEqual({
    letter: 'B',
    accidental: 'b',
    quality: 'major',
  });
});
it('preserves pitches and qualities across every key and scale', () => {
  for (const tonic of projectTonics)
    for (const mode of projectModes) {
      const picker = chordPicker(tonic, mode);
      const roundTrip = projectDegrees.map((d) =>
        picker.degree(picker.choice(d)),
      );
      expect(createProgression(tonic, roundTrip, { mode })).toEqual(
        createProgression(tonic, projectDegrees, { mode }),
      );
    }
});
it('builds full ninth chords and keeps mixed voice counts in a saved song', () => {
  expect(exampleNinthProgression.map((c) => c.notes)).toEqual([
    ['D', 'F', 'A', 'C', 'E'],
    ['G', 'B', 'D', 'F', 'A'],
    ['C', 'E', 'G', 'B', 'D'],
  ]);
  const saved = readProject(serializeProject(exampleMixedChords));
  const track = projectArrangement(saved).entries[0].section.tracks[0];
  expect(track.steps.map((s) => s.pitches.length)).toEqual([3, 4, 5, 5]);
});

it('spells a B-flat major ninth as stacked thirds', () => {
  expect(
    chordNoteNames('B', createProgression('C', ['bVIImaj9'])[0].notes),
  ).toEqual(['B♭', 'D', 'F', 'A', 'C']);
});
