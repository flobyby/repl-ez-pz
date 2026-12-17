import { drumSampleIds } from '../sounds/catalog.js';
import { DrumKit } from './lib/kits.js';
import type { DrumVoice } from './lib/loops.js';

export const tr808Alias = 'dirt808';
export const drumMachineSamplesSource =
  'https://raw.githubusercontent.com/felixroos/dough-samples/main/tidal-drum-machines.json';

/** Verified bank names and indices; audio-specific details stay at the edge. */
export const drumKitSamples: Readonly<
  Record<DrumKit, Readonly<Record<DrumVoice, string>>>
> = {
  [DrumKit.Default]: drumSampleIds,
  [DrumKit.TR808]: {
    kick: '808bd',
    snare: '808sd',
    hiHat: `${tr808Alias}:1`,
    rimshot: `${tr808Alias}:5`,
  },
  [DrumKit.TR909]: {
    kick: 'RolandTR909_bd',
    snare: 'RolandTR909_sd',
    hiHat: 'RolandTR909_hh',
    rimshot: 'RolandTR909_rim',
  },
  // Gretsch has no dedicated rimshot; use its soft snare articulation.
  [DrumKit.Acoustic]: {
    kick: 'gretsch:13',
    snare: 'gretsch:20',
    hiHat: 'gretsch:4',
    rimshot: 'gretsch:21',
  },
};
