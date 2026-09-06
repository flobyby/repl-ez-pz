import type { Song } from '../song.js';

const song: Song = {
  title: 'First song',
  description: 'A drum and sawtooth synthesizer pattern.',
  async play(): Promise<void> {
    const { playFirstSong } = await import('../first-song.js');

    await playFirstSong();
  },
};

export default song;
