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
  it('reports natural completion and ignores stale completion after switching songs', async () => {
    const stop = vi.fn(async () => {});
    const ended = vi.fn();
    const player = new SongPlayer(stop, ended);
    let finish: (() => void) | undefined;
    const song: Song = {
      title: 'Once',
      description: '',
      async play(context) {
        finish = context?.onEnded;
      },
    };
    await player.play(song);
    finish?.();
    expect(ended).toHaveBeenCalledWith(song);
    await player.stop();
    expect(stop).not.toHaveBeenCalled();
    await player.play(song);
    await player.play(createSong('Next'));
    finish?.();
    expect(ended).toHaveBeenCalledTimes(1);
    await player.stop();
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it('aborts loading without stopping an uninitialized audio engine', async () => {
    const stop = vi.fn(async () => {});
    const player = new SongPlayer(stop);
    let signal: AbortSignal | undefined;
    let release!: () => void;
    const loading = new Promise<void>((resolve) => {
      release = resolve;
    });
    const playing = player.play({
      title: 'Loading',
      description: '',
      async play(context) {
        signal = context?.signal;
        await loading;
      },
    });
    await Promise.resolve();
    await player.stop();
    expect(signal?.aborted).toBe(true);
    expect(stop).not.toHaveBeenCalled();
    release();
    await playing;
    await player.stop();
    expect(stop).not.toHaveBeenCalled();
  });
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
