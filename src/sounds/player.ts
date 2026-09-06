import { hush, initStrudel, note, s, samples } from '@strudel/web';

import { dirtSamplesSource, type Sound } from './catalog.js';

let initialization: Promise<unknown> | undefined;

function initialize(): Promise<unknown> {
  initialization ??= initStrudel({
    prebake: () => samples(dirtSamplesSource),
  });

  return initialization;
}

/** Plays one catalog sound and stops a previous preview first. */
export async function playSoundPreview(sound: Sound): Promise<void> {
  await initialize();
  hush();

  if (sound.source === 'synthesizer') {
    note('c3').sound(sound.id).release(0.35).gain(0.7).play();
    return;
  }

  s(sound.id).gain(0.8).play();
}

/** Stops the active sound preview. */
export function stopSoundPreview(): void {
  hush();
}
