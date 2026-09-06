import { describe, expect, it, vi } from 'vitest';

import { SongPlayer } from '../src/song-player.js';
import type { Song } from '../src/song.js';

function createSong(title: string, play = vi.fn<() => Promise<void>>()): Song {
  return {
    title,
    description: `${title} description`,
    play,
  };
}

describe('SongPlayer', () => {
  it('stops the active song before playing another one', async () => {
    const stopPlayback = vi.fn<() => Promise<void>>().mockResolvedValue();
    const player = new SongPlayer(stopPlayback);
    const firstSong = createSong('First song');
    const secondSong = createSong('Second song');

    await player.play(firstSong);
    await player.play(secondSong);

    expect(firstSong.play).toHaveBeenCalledOnce();
    expect(stopPlayback).toHaveBeenCalledOnce();
    expect(secondSong.play).toHaveBeenCalledOnce();
  });

  it('does not stop playback before the first song', async () => {
    const stopPlayback = vi.fn<() => Promise<void>>().mockResolvedValue();
    const player = new SongPlayer(stopPlayback);

    await player.play(createSong('First song'));

    expect(stopPlayback).not.toHaveBeenCalled();
  });

  it('stops the active song when requested', async () => {
    const stopPlayback = vi.fn<() => Promise<void>>().mockResolvedValue();
    const player = new SongPlayer(stopPlayback);

    await player.play(createSong('First song'));
    await player.stop();
    await player.stop();

    expect(stopPlayback).toHaveBeenCalledOnce();
  });
});
