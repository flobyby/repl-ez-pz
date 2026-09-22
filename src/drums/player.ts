import { hush, initStrudel, s, samples } from '@strudel/web';
import { dirtSamplesSource } from '../sounds/catalog.js';
import { drumLoopCyclesPerSecond, type DrumLoop } from './lib/loops.js';
import { toStrudelDrumLoop } from './strudel.js';
import { DrumKit } from './lib/kits.js';
import { drumMachineSamplesSource } from './kit-samples.js';

let initialization: Promise<unknown> | undefined;
let initialized = false;
let request = 0;
let drumMachines: Promise<unknown> | undefined;

/** Only the latest requested preview may start after sample initialization. */
export async function playDrumLoop(
  loop: DrumLoop,
  kit: DrumKit = DrumKit.Default,
): Promise<boolean> {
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
  if (kit === DrumKit.TR909) {
    drumMachines ??= Promise.resolve(samples(drumMachineSamplesSource)).catch(
      (error: unknown) => {
        drumMachines = undefined;
        throw error;
      },
    );
    await drumMachines;
    if (current !== request) return false;
  }
  s(toStrudelDrumLoop(loop, kit))
    .cps(drumLoopCyclesPerSecond(loop))
    .gain(0.65)
    .play();
  return true;
}

export function stopDrumLoop(): void {
  request += 1;
  if (initialized) hush();
}
