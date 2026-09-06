import { describe, expect, it } from 'vitest';

import chordProgression from '../../src/songs/chord-progression.js';
import firstSong from '../../src/songs/first-song.js';

describe('song catalog entries', () => {
  it('provides metadata for the chord progression', () => {
    expect(chordProgression).toMatchObject({
      title: 'Chord progression',
      description: 'C major, G minor, G minor, A major seventh.',
    });
  });

  it('provides metadata for the first song', () => {
    expect(firstSong).toMatchObject({
      title: 'First song',
      description: 'A drum and sawtooth synthesizer pattern.',
    });
  });
});
