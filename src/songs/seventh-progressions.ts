import { exampleSeventhProgression } from '../progressions/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Seventh chords: ii–V–I',
  description:
    'Dm7–G7–Cmaj7–Cmaj7 with four-voice loop-aware voice leading: four bars in closed spacing, then four in drop-2 spacing on piano at 100 BPM.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        (['closed', 'drop2'] as const).map((spacing) => ({
          section: createSection({
            name: spacing,
            bars: 4,
            tracks: [
              piano({
                steps: voiceLead(exampleSeventhProgression, {
                  spacing,
                  strategy: 'global',
                  loop: true,
                }).map(polyphony),
              }),
            ],
          }),
        })),
        createTiming(100),
      ),
    );
  },
};
export default song;
