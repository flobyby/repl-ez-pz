import { getDrumLoop } from './lib/loops.js';
import { DrumKit } from './lib/kits.js';
import { createDrumTrack } from '../tracks/lib/drum-track.js';
import { createTiming, timeSignature } from '../timing/lib/timing.js';
import { createSection } from '../sections/lib/section.js';
import { createArrangement } from '../arrangements/lib/arrangement.js';
import { rotateDrumTrack, reverseDrumTrack } from './lib/transform.js';

/** Substitute any typed catalog ID, for example 'waltz' or 'trap'. */
export const exampleDrumLoop = getDrumLoop('rock.simple');
/** Pass this as the second argument to playDrumLoop to change only the sound. */
export const exampleDrumKit = DrumKit.TR808;

const source = getDrumLoop('rock.syncop');
export const exampleTransformTrack = createDrumTrack({
  name: 'Syncopated groove',
  hits: source.hits,
  subdivisions: source.subdivisions,
  timeSignature: timeSignature(source.beatsPerBar, source.beatUnit),
  kit: exampleDrumKit,
});

/** Original groove, shifted one quarter note later, then mirrored grid slots. */
export const exampleDrumTransforms = createArrangement(
  [
    { name: 'Original groove', track: exampleTransformTrack },
    {
      name: 'Rotated groove',
      track: rotateDrumTrack(exampleTransformTrack, 8),
    },
    { name: 'Reversed groove', track: reverseDrumTrack(exampleTransformTrack) },
  ].map(({ name, track }) => ({
    section: createSection({ name, bars: 2, drums: [track] }),
  })),
  createTiming(100),
);
