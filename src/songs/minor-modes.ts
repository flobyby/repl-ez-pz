import { exampleMinorModes } from '../progressions/example.js';
import { voiceLead } from '../voice-leading/lib/voice-leading.js';
import { polyphony } from '../polyphony/lib/polyphony.js';
import { piano } from '../instruments/lib/instrument.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { createTiming } from '../timing/lib/timing.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Minor scales: natural, harmonic, melodic',
  description:
    'Compare i–VI–vii°–i in A natural minor, harmonic minor, and ascending melodic minor: four bars each on piano at 100 BPM. Chord qualities stay explicit.',
  async play() {
    const { playArrangement } = await import('../arrangements/strudel.js');
    await playArrangement(
      createArrangement(
        exampleMinorModes.map(({ mode, chords }) => ({
          section: createSection({
            name: mode,
            bars: 4,
            tracks: [piano({ steps: voiceLead(chords).map(polyphony) })],
          }),
        })),
        createTiming(100),
      ),
    );
  },
};
export default song;
