import { exampleBassTrack, exampleChordTrack } from '../tracks/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Tracks',
  description:
    'Independent chord and bass tracks playing I – V – IV – vi together.',
  async play(): Promise<void> {
    const { initStrudel, stack } = await import('@strudel/web');
    const { toStrudelTrack } = await import('../tracks/strudel.js');
    await initStrudel();
    stack(
      toStrudelTrack(exampleChordTrack, 'triangle').release(0.7),
      toStrudelTrack(exampleBassTrack, 'sine').release(0.4),
    ).play();
  },
};

export default song;
