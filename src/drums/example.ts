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

/** First bar: rock groove. Second bar: a snare fill on its final beat. */
export const exampleMultiBarDrums = createDrumTrack({
  name: 'Two-bar groove and fill',
  bars: 2,
  subdivisions: 8,
  timeSignature: timeSignature(4),
  kit: exampleDrumKit,
  hits: {
    kick: [0, 16, 32, 48],
    snare: [8, 24, 40, 56, 58, 60, 62],
    hiHat: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52],
    rimshot: [],
  },
});
export const exampleMultiBarArrangement = createArrangement(
  [
    {
      section: createSection({
        name: 'Groove and fill',
        bars: 4,
        drums: [exampleMultiBarDrums],
      }),
    },
  ],
  createTiming(100),
);
