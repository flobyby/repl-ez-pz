import {
  exampleTiming,
  timingChords,
  sevenBeatDrums,
} from '../timing/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Polymeter: 4/4 against 7/4',
  description:
    'Four-beat chords and seven-beat drums share 100 BPM, realigning after 28 beats.',
  async play(): Promise<void> {
    const { playTimedEnsemble } = await import('../timing/strudel.js');
    await playTimedEnsemble(
      {
        pitched: [{ track: timingChords, sound: 'triangle' }],
        drums: [sevenBeatDrums],
      },
      exampleTiming,
    );
  },
};
export default song;
