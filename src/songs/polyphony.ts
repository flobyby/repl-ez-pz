import { examplePolyphony } from '../polyphony/example.js';
import { toStrudelPolyphonySequence } from '../polyphony/strudel.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Polyphony',
  description:
    'One note, three simultaneous notes, a doubled-root chord, then a rest.',
  async play(): Promise<void> {
    const { initStrudel, note } = await import('@strudel/web');
    await initStrudel();
    note(toStrudelPolyphonySequence(examplePolyphony))
      .sound('triangle')
      .release(0.7)
      .gain(0.3)
      .play();
  },
};

export default song;
