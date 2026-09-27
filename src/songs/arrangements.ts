import { exampleArrangement } from '../arrangements/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Song arrangements',
  description:
    'A 15-bar song at 100 BPM: intro, two verses, a silent break, and two polymeter sections. The full arrangement loops.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleArrangement);
  },
};
export default song;
