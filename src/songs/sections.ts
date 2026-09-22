import { exampleVerse, sectionExampleTiming } from '../sections/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Sections: verse',
  description:
    'A reusable four-bar verse at 100 BPM: two bars of C, two of F, with rock drums.',
  async play(): Promise<void> {
    const { playSection } = await import('../sections/strudel.js');
    await playSection(exampleVerse, sectionExampleTiming);
  },
};
export default song;
