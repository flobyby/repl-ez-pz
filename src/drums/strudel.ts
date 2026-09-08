import type { DrumLoop, DrumVoice } from './lib/loops.js';
import { drumSampleIds } from '../sounds/catalog.js';

const samples: Readonly<Record<DrumVoice, string>> = {
  kick: drumSampleIds.kick,
  snare: drumSampleIds.snare,
  hiHat: drumSampleIds.hiHat,
  rimshot: drumSampleIds.rimshot,
};

/** Each lane spans exactly one bar; commas combine simultaneous drum lanes. */
export function toStrudelDrumLoop(loop: DrumLoop): string {
  const voices = Object.keys(samples) as DrumVoice[];
  const lanes = voices
    .filter((voice) => loop.hits[voice].length > 0)
    .map((voice) => {
      const hits = new Set(loop.hits[voice]);
      const steps = Array.from(
        { length: loop.beatsPerBar * loop.subdivisions },
        (_, index) => (hits.has(index) ? samples[voice] : '~'),
      );
      return `[${steps.join(' ')}]`;
    });
  return lanes.length === 0 ? '~' : lanes.join(', ');
}
