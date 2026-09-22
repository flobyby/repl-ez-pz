import { getDrumLoop } from './lib/loops.js';
import { DrumKit } from './lib/kits.js';

/** Substitute any typed catalog ID, for example 'waltz' or 'trap'. */
export const exampleDrumLoop = getDrumLoop('rock.simple');
/** Pass this as the second argument to playDrumLoop to change only the sound. */
export const exampleDrumKit = DrumKit.TR808;
