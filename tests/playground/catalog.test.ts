import { describe, expect, it, vi } from 'vitest';
import {
  buildCatalog,
  filterCatalog,
} from '../../src/playground/lib/catalog.js';

const play = vi.fn(async () => {});
const entries = buildCatalog(
  {
    './songs/degree-progression.ts': {
      default: {
        title: 'Chord degrees',
        description: 'Major scale piano',
        play,
      },
    },
    './songs/drums.ts': {
      default: {
        title: 'Drum groove',
        description: 'Rock rhythm on an 808',
        play,
      },
    },
  },
  {
    './songs/degree-progression.ts':
      "import { exampleProgression } from '../progressions/example.js';",
    './progressions/example.ts': "createProgression('C', ['I', 'V']);",
    './songs/drums.ts': '// Actual drum playback code',
  },
);
describe('example browser', () => {
  it('preserves demo anchors and pairs source files without initializing audio', () => {
    expect(entries[0].id).toBe('song-degree-progression');
    expect(entries[0].category).toBe('harmony');
    expect(entries[0].sources[0]).toEqual({
      path: 'src/progressions/example.ts',
      code: "createProgression('C', ['I', 'V']);",
    });
    expect(entries[1].sources[0].code).toBe('// Actual drum playback code');
    expect(play).not.toHaveBeenCalled();
  });
  it('combines category filtering with case-insensitive multiple search terms', () => {
    expect(filterCatalog(entries, 'rhythm', 'ROCK 808')).toEqual([entries[1]]);
    expect(filterCatalog(entries, 'harmony', '808')).toEqual([]);
    expect(filterCatalog(entries, 'all', '   ')).toEqual(entries);
  });
});
