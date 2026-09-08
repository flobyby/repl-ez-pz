import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDrumLoop } from '../../src/drums/lib/loops.js';

const audio = vi.hoisted(() => ({
  hush: vi.fn(),
  initStrudel: vi.fn(),
  samples: vi.fn(),
  s: vi.fn(),
  cps: vi.fn(),
  gain: vi.fn(),
  play: vi.fn(),
}));
vi.mock('@strudel/web', () => audio);

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  audio.initStrudel.mockResolvedValue(undefined);
  audio.s.mockReturnValue(audio);
  audio.cps.mockReturnValue(audio);
  audio.gain.mockReturnValue(audio);
});

describe('drum preview player', () => {
  it('never stops the audio engine before initialization finishes', async () => {
    let ready = false;
    let finish!: () => void;
    audio.hush.mockImplementation(() => {
      if (!ready) throw new TypeError('Audio engine is not initialized');
    });
    audio.initStrudel.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = () => {
          ready = true;
          resolve();
        };
      }),
    );
    const { playDrumLoop, stopDrumLoop } =
      await import('../../src/drums/player.js');
    expect(() => stopDrumLoop()).not.toThrow();
    const pending = playDrumLoop(getDrumLoop('waltz'));
    expect(audio.hush).not.toHaveBeenCalled();
    finish();
    await expect(pending).resolves.toBe(true);
    expect(audio.hush).toHaveBeenCalledTimes(1);
    stopDrumLoop();
    expect(audio.hush).toHaveBeenCalledTimes(2);
  });
  it('initializes samples once and applies the meter-aware tempo', async () => {
    const { playDrumLoop } = await import('../../src/drums/player.js');
    await playDrumLoop(getDrumLoop('waltz'));
    const options = audio.initStrudel.mock.calls[0][0] as { prebake(): void };
    options.prebake();
    expect(audio.samples).toHaveBeenCalledWith(
      'github:tidalcycles/dirt-samples',
    );
    expect(audio.cps).toHaveBeenLastCalledWith(0.5);
    await playDrumLoop(getDrumLoop('trap'));
    expect(audio.cps).toHaveBeenLastCalledWith(140 / 240);
    expect(audio.initStrudel).toHaveBeenCalledTimes(1);
    expect(audio.hush).toHaveBeenCalledTimes(2);
    expect(audio.play).toHaveBeenCalledTimes(2);
  });
  it('does not start a pending preview after Stop', async () => {
    let finish!: () => void;
    audio.initStrudel.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const { playDrumLoop, stopDrumLoop } =
      await import('../../src/drums/player.js');
    const pending = playDrumLoop(getDrumLoop('waltz'));
    stopDrumLoop();
    expect(audio.hush).not.toHaveBeenCalled();
    finish();
    expect(await pending).toBe(false);
    expect(audio.play).not.toHaveBeenCalled();
  });
  it('starts only the latest selection during loading', async () => {
    let finish!: () => void;
    audio.initStrudel.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const { playDrumLoop } = await import('../../src/drums/player.js');
    const first = playDrumLoop(getDrumLoop('waltz'));
    const latest = playDrumLoop(getDrumLoop('trap'));
    finish();
    expect(await first).toBe(false);
    expect(await latest).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
  it('allows retrying after initialization fails', async () => {
    audio.initStrudel.mockRejectedValueOnce(new Error('offline'));
    const { playDrumLoop } = await import('../../src/drums/player.js');
    await expect(playDrumLoop(getDrumLoop('waltz'))).rejects.toThrow('offline');
    expect(audio.hush).not.toHaveBeenCalled();
    await expect(playDrumLoop(getDrumLoop('waltz'))).resolves.toBe(true);
  });
});
