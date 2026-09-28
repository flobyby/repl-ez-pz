import {
  exampleVerse,
  examplePolymeterSection,
  sectionExampleTiming,
} from '../sections/example.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from './lib/arrangement.js';
import type { ArrangementPlaybackOptions } from './strudel.js';

export const exampleOneShotOptions = {
  mode: 'once',
} satisfies ArrangementPlaybackOptions;

export const exampleArrangement = createArrangement(
  [
    {
      section: createSection({
        name: 'Intro',
        bars: 2,
        tracks: exampleVerse.tracks,
      }),
    },
    { section: exampleVerse, repeat: 2 },
    { section: createSection({ name: 'Break', bars: 1 }) },
    { section: examplePolymeterSection, repeat: 2 },
  ],
  sectionExampleTiming,
);
