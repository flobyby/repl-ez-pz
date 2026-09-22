import { exampleDrumLoop, exampleDrumKit } from '../drums/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Drum loop example',
  description: 'A simple rock groove on an 808 kit in 4/4 at 110 BPM.',
  async play(): Promise<void> {
    const { playDrumLoop } = await import('../drums/player.js');
    await playDrumLoop(exampleDrumLoop, exampleDrumKit);
  },
};
export default song;
