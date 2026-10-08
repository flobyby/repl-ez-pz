import { exampleLoopVoiceLeading } from '../voice-leading/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Voice leading: smoother loops',
  description:
    'C–D–C repeats twice with greedy voicings, then twice with whole-phrase optimization including the return to the opening chord, on piano at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(exampleLoopVoiceLeading);
  },
};
export default song;
