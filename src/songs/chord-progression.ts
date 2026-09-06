import type { Song } from '../song.js';

const song: Song = {
  title: 'Chord progression',
  description: 'C major, G minor, G minor, A major seventh.',
  async play(): Promise<void> {
    const { playChordDemo } = await import('../chords/demo.js');

    await playChordDemo();
  },
};

export default song;
