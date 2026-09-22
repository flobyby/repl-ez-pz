import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => {
  const pattern = { slow: vi.fn(), restartJoin: vi.fn(), play: vi.fn() };
  return {
    pattern,
    pure: vi.fn(() => pattern),
    toStrudelEnsemble: vi.fn(() => pattern),
    initializeTimedAudio: vi.fn(async () => {}),
  };
});
vi.mock('@strudel/web', () => ({ pure: mocks.pure }));
vi.mock('../../src/timing/strudel.js', () => ({
  toStrudelEnsemble: mocks.toStrudelEnsemble,
  initializeTimedAudio: mocks.initializeTimedAudio,
}));
import { playSection, toStrudelSection } from '../../src/sections/strudel.js';
import {
  examplePolymeterSection,
  sectionExampleTiming,
} from '../../src/sections/example.js';
import { createTiming, timeSignature } from '../../src/timing/lib/timing.js';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.pattern.slow.mockReturnValue(mocks.pattern);
  mocks.pattern.restartJoin.mockReturnValue(mocks.pattern);
});

describe('section playback', () => {
  it('resets the ensemble at the parent meter boundary without stretching its tracks', () => {
    toStrudelSection(
      examplePolymeterSection,
      sectionExampleTiming,
      () => 'sine',
    );
    expect(mocks.pattern.slow).toHaveBeenCalledExactlyOnceWith(8);
    expect(mocks.pattern.restartJoin).toHaveBeenCalledTimes(1);
    expect(mocks.toStrudelEnsemble).toHaveBeenCalledWith(
      {
        pitched: [{ track: examplePolymeterSection.tracks[0], sound: 'sine' }],
        drums: examplePolymeterSection.drums,
      },
      sectionExampleTiming,
    );
    expect(mocks.pattern.play).not.toHaveBeenCalled();
  });
  it('initializes audio before starting the section', async () => {
    await playSection(examplePolymeterSection, sectionExampleTiming);
    expect(mocks.initializeTimedAudio).toHaveBeenCalledTimes(1);
    expect(mocks.pattern.play).toHaveBeenCalledTimes(1);
    expect(mocks.initializeTimedAudio.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.pattern.play.mock.invocationCallOrder[0],
    );
  });
  it('rejects an invalid section before audio initialization', async () => {
    await expect(
      playSection(
        { ...examplePolymeterSection, bars: 0 },
        createTiming(100, timeSignature(4)),
      ),
    ).rejects.toThrow(RangeError);
    expect(mocks.initializeTimedAudio).not.toHaveBeenCalled();
  });
});
