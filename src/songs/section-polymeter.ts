import {
  examplePolymeterSection,
  sectionExampleTiming,
} from '../sections/example.js';
import type { Song } from '../song.js';

const song: Song = {
  title: 'Sections: polymeter boundary',
  description:
    'A two-bar 4/4 section: the seven-beat drum pattern restarts every eight beats.',
  async play(): Promise<void> {
    const { playSection } = await import('../sections/strudel.js');
    await playSection(examplePolymeterSection, sectionExampleTiming);
  },
};
export default song;
