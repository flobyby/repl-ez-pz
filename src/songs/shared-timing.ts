import {
  exampleTiming,
  timingChords,
  timingBass,
  timingDrums,
} from '../timing/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Shared timing',
  description:
    'Chords, quarter-note bass, and rock drums together at 100 BPM in 4/4.',
  async play(): Promise<void> {
    const { playTimedEnsemble } = await import('../timing/strudel.js');
    await playTimedEnsemble(
      {
        pitched: [
          { track: timingChords, sound: 'triangle' },
          { track: timingBass, sound: 'sine' },
        ],
        drums: [timingDrums],
      },
      exampleTiming,
    );
  },
};
export default song;
