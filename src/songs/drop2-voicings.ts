import { exampleDrop2Arrangement } from '../voice-leading/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Open voicings: drop-2',
  description:
    'Four bars of C–G–Am–F with closed piano voicings, then four with the second-highest voice dropped an octave. Both use global loop-aware voice leading at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleDrop2Arrangement);
  },
};
export default song;
