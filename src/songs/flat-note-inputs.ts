import { exampleFlatKey } from '../notes/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Flat-key inputs: B-flat ii–V–I',
  description:
    'Cm7–F7–Bbmaj7–Bbmaj7, built from a typed B-flat tonic with canonical internal pitches and drop-2 loop-aware piano voicings at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        [
          {
            section: createSection({
              name: 'B-flat',
              bars: 4,
              tracks: [
                piano({
                  steps: voiceLead(exampleFlatKey, {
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
