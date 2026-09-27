import { exampleStrumming } from '../strumming/example.js';
import type { Song } from '../song.js';
const song: Song = {
  title: 'Chord strumming',
  description:
    'Four bars of ascending guitar chords, then four descending, with one eighth of a beat between voices at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleStrumming);
  },
};
export default song;
