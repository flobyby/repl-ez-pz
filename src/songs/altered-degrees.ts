import { exampleAlteredProgression } from '../progressions/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Altered scale degrees',
  description:
    'C–B-flat–A-flat–F: I–bVII–bVI–IV borrows major chords outside C major, voiced smoothly on piano at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        [
          {
            section: createSection({
              name: 'Borrowed chords',
              bars: 4,
              tracks: [
                piano({
                  steps: voiceLead(exampleAlteredProgression).map(polyphony),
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
