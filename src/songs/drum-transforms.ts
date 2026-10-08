import { exampleDrumTransforms } from '../drums/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Drum pattern transformations',
  description:
    'Two bars of a syncopated 808 groove, two shifted one beat later, then two with reversed grid slots, at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleDrumTransforms);
  },
};
export default song;
