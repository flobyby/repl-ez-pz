import { exampleDiminishedSevenths } from '../progressions/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Diminished sevenths: minor harmony',
  description:
    'B half-diminished7–E7–Am7–G# diminished7, using A harmonic-minor roots and explicit chord qualities, with drop-2 loop-aware piano voicings at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        [
          {
            section: createSection({
              name: 'Minor seventh harmony',
              bars: 4,
              tracks: [
                piano({
                  steps: voiceLead(exampleDiminishedSevenths, {
                    spacing: 'drop2',
                    strategy: 'global',
                    loop: true,
                  }).map(polyphony),
                }),
              ],
            }),
          },
        ],
        createTiming(100),
      ),
    );
  },
};
export default song;
