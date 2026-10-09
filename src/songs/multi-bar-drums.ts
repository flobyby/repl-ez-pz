import { exampleMultiBarArrangement } from '../drums/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Multi-bar drums: groove and fill',
  description:
    'A two-bar 808 phrase: a rock groove followed by a snare fill, repeated over a four-bar section at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleMultiBarArrangement);
  },
};
export default song;
