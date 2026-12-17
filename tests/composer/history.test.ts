import { expect, it } from 'vitest';
import {
  exampleProject,
  exampleTempoUndo,
} from '../../src/composer/example.js';
import { ProjectHistory } from '../../src/composer/lib/history.js';

const initial = { project: exampleProject, section: 0, track: 0 };
const edit = (name: string) => ({
  ...initial,
  project: { ...exampleProject, name },
});

it('restores edits and selection without counting navigation as an edit', () => {
  expect(exampleTempoUndo()).toEqual(exampleProject);
  const history = new ProjectHistory(initial);
  const selected = { ...initial, track: 1 };
  history.record(selected);
  expect(history.canUndo).toBe(false);
  history.record(edit('New'));
  expect(history.move('undo')).toEqual(selected);
  history.record(initial);
  expect(history.move('redo')).toEqual(edit('New'));
  expect(history.canRedo).toBe(false);
});

it('groups typing until focus leaves and clears redo after a new edit', () => {
  const history = new ProjectHistory(initial);
  history.record(edit('A'), true);
  history.record(edit('AB'), true);
  history.endGroup();
  history.record(edit('ABC'), true);
  expect(history.move('undo')).toEqual(edit('AB'));
  expect(history.move('undo')).toEqual(initial);
  expect(history.canUndo).toBe(false);
  history.record(edit('Other'));
  expect(history.canRedo).toBe(false);
});

it('retains the last hundred edits and safely stops at either boundary', () => {
  const history = new ProjectHistory(initial);
  for (let i = 0; i <= 100; i++) history.record(edit(String(i)));
  for (let i = 0; i < 100; i++) history.move('undo');
  expect(history.move('undo')).toEqual(edit('0'));
  expect(history.canUndo).toBe(false);
  expect(history.canRedo).toBe(true);
});
