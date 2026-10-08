import { exampleVoiceLeading } from '../voice-leading/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Automatic voice leading',
  description:
    'Compare four bars of C–G–Am–F in root position with four bars of closer inversions, on piano at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleVoiceLeading);
  },
};
export default song;
