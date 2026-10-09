import { examplePatternVariations } from '../patterns/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Pattern variations: reverse and stretch',
  description:
    'A one-bar piano phrase, the same notes and rest in reverse order, then a two-bar version with every duration doubled, at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(examplePatternVariations);
  },
};
export default song;
