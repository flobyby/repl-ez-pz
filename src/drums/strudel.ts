import type { DrumLoop, DrumVoice } from './lib/loops.js';
import { DrumKit } from './lib/kits.js';
import { drumKitSamples } from './kit-samples.js';

/** Each lane spans exactly one bar; commas combine simultaneous drum lanes. */
export function toStrudelDrumLoop(
  loop: DrumLoop,
  kit: DrumKit = DrumKit.Default,
): string {
  return toStrudelDrumGrid(
    loop.hits,
    loop.beatsPerBar * loop.subdivisions,
    kit,
  );
}

/** Serializes an already validated, one-bar grid without setting tempo. */
export function toStrudelDrumGrid(
  hitsByVoice: DrumLoop['hits'],
  gridSize: number,
  kit: DrumKit,
): string {
  const samples = drumKitSamples[kit];
  const voices: readonly DrumVoice[] = ['kick', 'snare', 'hiHat', 'rimshot'];
  const lanes = voices
    .filter((voice) => hitsByVoice[voice].length > 0)
    .map((voice) => {
      const hits = new Set(hitsByVoice[voice]);
      const steps = Array.from({ length: gridSize }, (_, index) =>
        hits.has(index) ? samples[voice] : '~',
      );
      return `[${steps.join(' ')}]`;
    });
  return lanes.length === 0 ? '~' : lanes.join(', ');
}
