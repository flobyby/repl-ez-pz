import { exampleInstruments } from '../instruments/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Instrument helpers',
  description:
    'Four bars of piano and bass, then four of guitar and bass, using synthesized instrument approximations at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleInstruments);
  },
};
export default song;
