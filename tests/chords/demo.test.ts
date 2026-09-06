import { describe, expect, it } from 'vitest';

import { createChordDemoProgression } from '../../src/chords/progression.js';

describe('createChordDemoProgression', () => {
  it('builds the C major, G minor, G minor, A major seventh progression', () => {
    expect(createChordDemoProgression()).toBe(
      '<c4 e4 g4> <g3 a#3 d3> <g3 a#3 d3> <a3 c#3 e3 g#3>',
    );
  });
});
