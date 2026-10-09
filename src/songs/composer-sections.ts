import { exampleSongProject } from '../composer/example.js';
import { projectArrangement } from '../composer/lib/project.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Composition studio: verse and chorus',
  description:
    'A ten-bar song built from a repeated piano/bass verse and a shorter chorus, with a drum backbeat at 100 BPM.',
  async play(context) {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(projectArrangement(exampleSongProject), undefined, {
      signal: context?.signal,
    });
  },
};
export default song;
