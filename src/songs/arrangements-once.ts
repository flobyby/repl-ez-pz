import {
  exampleArrangement,
  exampleOneShotOptions,
} from '../arrangements/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Song arrangements — play once',
  description:
    'The 15-bar arrangement plays once and stops after 36 seconds, including repeats and the silent break.',
  async play(context) {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleArrangement, undefined, {
      ...exampleOneShotOptions,
      onEnded: context?.onEnded,
      signal: context?.signal,
    });
  },
};
export default song;
