import { exampleProgression } from '../progressions/example.js';
import { toStrudelProgression } from '../progressions/strudel.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Scale degree progression',
  description: 'I – V – IV – vi in C major: C, G, F, Am.',
  async play(): Promise<void> {
    const { initStrudel, note } = await import('@strudel/web');
    await initStrudel();
    note(toStrudelProgression(exampleProgression, 4))
      .sound('triangle')
      .release(0.7)
      .gain(0.5)
      .play();
  },
};

export default song;
