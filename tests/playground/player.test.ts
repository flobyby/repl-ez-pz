import { expect, it, vi } from 'vitest';
import { PlaygroundPlayer } from '../../src/playground/lib/player.js';
import type { Song } from '../../src/song.js';

it('serializes starts, then allows Stop without racing the loading state', async () => {
  const stop = vi.fn(async () => {});
  const changed = vi.fn();
  const player = new PlaygroundPlayer(stop, changed);
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const song: Song = {
    title: 'Pending',
    description: '',
    play: async () => pending,
  };
  const start = player.play('one', song);
  await player.play('two', { ...song, play: vi.fn() });
  await player.stop();
  expect(player.state.phase).toBe('loading');
  expect(stop).not.toHaveBeenCalled();
  release();
  await start;
  expect(player.state).toMatchObject({ phase: 'playing', id: 'one' });
  await player.stop();
  expect(stop).toHaveBeenCalledOnce();
  expect(player.state.phase).toBe('idle');
});
it('reports natural completion and actionable playback errors', async () => {
  const player = new PlaygroundPlayer(
    async () => {},
    () => {},
  );
  await player.play('once', {
    title: 'Once',
    description: '',
    async play(context) {
      context?.onEnded();
    },
  });
  expect(player.state.phase).toBe('finished');
  await player.play('bad', {
    title: 'Bad',
    description: '',
    async play() {
      throw new Error('Could not load samples');
    },
  });
  expect(player.state).toMatchObject({
    phase: 'error',
    error: 'Could not load samples',
  });
});
