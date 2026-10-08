import { examplePatterns } from '../patterns/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Reusable patterns',
  description:
    'A one-bar piano phrase played twice, then repeated seven semitones higher, with its rhythm and rest preserved at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(examplePatterns);
  },
};
export default song;
