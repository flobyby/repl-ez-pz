import { hush, initStrudel, s, samples } from '@strudel/web';
import { dirtSamplesSource } from '../sounds/catalog.js';
import { drumLoopCyclesPerSecond, type DrumLoop } from './lib/loops.js';
import { toStrudelDrumLoop } from './strudel.js';

let initialization: Promise<unknown> | undefined;
let initialized = false;
let request = 0;

/** Only the latest requested preview may start after sample initialization. */
export async function playDrumLoop(loop: DrumLoop): Promise<boolean> {
  const current = ++request;
  initialization ??= initStrudel({
    prebake: () => samples(dirtSamplesSource),
  }).catch((error: unknown) => {
    initialization = undefined;
    throw error;
  });
  await initialization;
  initialized = true;
  if (current !== request) return false;
  hush();
  s(toStrudelDrumLoop(loop))
    .cps(drumLoopCyclesPerSecond(loop))
    .gain(0.65)
    .play();
  return true;
}

export function stopDrumLoop(): void {
  request += 1;
  if (initialized) hush();
}
