import { expect, it } from 'vitest';
import {
  exampleLayeredProject,
  exampleReplCode,
} from '../../src/composer/example.js';
import { replCode } from '../../src/composer/repl.js';

it('exports a standalone REPL song with layered synths, drums and repeats', () => {
  expect(exampleReplCode).not.toMatch(/\b(import|export|dirt808)\b/);
  expect(exampleReplCode).toContain('setcpm(100/4)');
  expect(exampleReplCode).toContain('[8, pure(stack(');
  expect(exampleReplCode).toContain('.sound("triangle")');
  expect(exampleReplCode).toContain('.sound("sine")');
  expect(exampleReplCode).toContain('.bank("RolandTR808")');
});
it('keeps the duration of a muted column and handles empty playlists', () => {
  expect(
    replCode({
      ...exampleLayeredProject,
      lanes: exampleLayeredProject.lanes.map((row) => ({
        ...row,
        muted: true,
      })),
    }),
  ).toContain('[8, silence]');
  expect(replCode({ ...exampleLayeredProject, playlist: [] })).toMatch(/^\/\//);
});
