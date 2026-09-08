import { polyphony } from '../polyphony/lib/polyphony.js';
import { toStrudelPolyphonySequence } from '../polyphony/strudel.js';
import { exampleVoicings } from '../voicings/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Voicings and inversions',
  description:
    'C major in root position, first inversion, second inversion, and open spacing.',
  async play(): Promise<void> {
    const { initStrudel, note } = await import('@strudel/web');
    await initStrudel();
    note(toStrudelPolyphonySequence(exampleVoicings.map(polyphony)))
      .sound('triangle')
      .release(0.7)
      .gain(0.3)
      .play();
  },
};

export default song;
