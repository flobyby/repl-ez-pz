import { describe, expect, it } from 'vitest';

import {
  availablePacks,
  installedSoundGroups,
} from '../../src/sounds/catalog.js';

describe('sound catalog', () => {
  it('lists all configured synthesizer and drum sound identifiers once', () => {
    const soundIds = installedSoundGroups.flatMap((group) =>
      group.sounds.map((sound) => sound.id),
    );

    expect(soundIds).toEqual([
      'sine',
      'triangle',
      'square',
      'sawtooth',
      'white',
      'pink',
      'brown',
      'crackle',
      'bd',
      'sd',
      'rim',
      'cp',
      'hh',
      'oh',
      'cr',
      'rd',
      'ht',
      'mt',
      'lt',
      'sh',
      'cb',
      'tb',
      'perc',
      'misc',
      'fx',
    ]);
  });

  it('keeps listed packs out of the installed catalog', () => {
    expect(
      availablePacks.every((pack) => pack.status === 'not-installed'),
    ).toBe(true);
  });
});
