import { exampleMinorProgression } from '../progressions/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Minor-key progression',
  description:
    'Am–Dm–B diminished–E–Am: natural-minor roots with an explicit major dominant, voiced smoothly on piano at 90 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        [
          {
            section: createSection({
              name: 'A minor',
              bars: 5,
              tracks: [
                piano({
                  steps: voiceLead(exampleMinorProgression).map(polyphony),
                }),
              ],
            }),
          },
        ],
        createTiming(90),
      ),
    );
  },
};
export default song;
