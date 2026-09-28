import { exampleVariableTrack } from '../tracks/example.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';
const song: Song = {
  title: 'Variable note durations',
  description:
    'A four-beat piano phrase at 100 BPM: two half-beat notes, a one-beat rest, and a two-beat held note.',
  async play() {
    const { playTimedEnsemble } = await import('../timing/strudel.js');
    await playTimedEnsemble(
      { pitched: [{ track: exampleVariableTrack }], drums: [] },
      createTiming(100),
    );
  },
};
export default song;
