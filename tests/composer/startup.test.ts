import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { arrangementDurationInBeats } from '../../src/arrangements/lib/arrangement.js';
import { exampleProject, startupProject } from '../../src/composer/example.js';
import { projectArrangement } from '../../src/composer/lib/project.js';
import { replCode } from '../../src/composer/repl.js';

it('opens Lemon Afterglow while keeping New project a single progression', () => {
  expect(startupProject.name).toBe('Lemon Afterglow');
  expect(startupProject.drumPatterns).toHaveLength(5);
  expect(
    startupProject.sections.every((section) => !('drums' in section)),
  ).toBe(true);
  expect(startupProject.bpm).toBe(108);
  expect(startupProject.playlist).toHaveLength(7);
  expect(arrangementDurationInBeats(projectArrangement(startupProject))).toBe(
    176,
  );
  expect(exampleProject.playlist).toHaveLength(1);
});

it('ships the matching standalone Strudel example', () => {
  const file = new URL('../../Lemon-Afterglow.strudel.txt', import.meta.url);
  expect(readFileSync(file, 'utf8').trim()).toBe(replCode(startupProject));
});
