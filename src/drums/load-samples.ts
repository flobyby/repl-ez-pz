import { samples, soundAlias } from '@strudel/web';
import { dirtSamplesSource } from '../sounds/catalog.js';
import { tr808Alias } from './kit-samples.js';

export async function loadDrumSamples(): Promise<void> {
  await samples(dirtSamplesSource);
  // Mini-notation converts a numeric bank name into a number.
  soundAlias('808', tr808Alias);
}
