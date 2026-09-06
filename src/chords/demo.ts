import { initStrudel, note } from '@strudel/web';

import { createChordDemoProgression } from './progression.js';

/** Initializes Strudel and plays the library-backed chord progression. */
export async function playChordDemo(): Promise<void> {
  await initStrudel();

  note(createChordDemoProgression())
    .sound('sawtooth')
    .release(0.7)
    .gain(0.75)
    .play();
}
