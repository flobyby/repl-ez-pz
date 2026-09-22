import { exampleTiming, timingBass, tripletTrack } from '../timing/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Polyrhythm: three against two',
  description:
    'Three high notes against two bass notes over the same two-beat span.',
  async play(): Promise<void> {
    const { playTimedEnsemble } = await import('../timing/strudel.js');
    await playTimedEnsemble(
      {
        pitched: [
          { track: tripletTrack, sound: 'triangle' },
          { track: timingBass, sound: 'sine' },
        ],
        drums: [],
      },
      exampleTiming,
    );
  },
};
export default song;
