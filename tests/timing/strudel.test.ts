import { beforeEach, describe, expect, it, vi } from 'vitest';
const audio = vi.hoisted(() => {
  const pattern = {
    slow: vi.fn(),
    gain: vi.fn(),
    sound: vi.fn(),
    cps: vi.fn(),
    play: vi.fn(),
  };
  return {
    pattern,
    note: vi.fn(() => pattern),
    s: vi.fn(() => pattern),
    stack: vi.fn(() => pattern),
    initStrudel: vi.fn(),
    samples: vi.fn(),
    soundAlias: vi.fn(),
  };
});
vi.mock('@strudel/web', () => audio);
import {
  toStrudelEnsemble,
  playTimedEnsemble,
} from '../../src/timing/strudel.js';
import {
  exampleTiming,
  timingChords,
  timingDrums,
  sevenBeatDrums,
  tripletTrack,
} from '../../src/timing/example.js';
import { createTiming, timeSignature } from '../../src/timing/lib/timing.js';
import { createDrumTrack } from '../../src/tracks/lib/drum-track.js';

beforeEach(() => {
  vi.clearAllMocks();
  for (const method of [
    audio.pattern.slow,
    audio.pattern.gain,
    audio.pattern.sound,
    audio.pattern.cps,
  ])
    method.mockReturnValue(audio.pattern);
  audio.initStrudel.mockImplementation(
    async (options: { prebake(): unknown }) => {
      await options.prebake();
    },
  );
});

describe('shared playback clock', () => {
  it('renders second-bar hits across the full phrase instead of compressing them into one bar', () => {
    const drums = createDrumTrack({
      name: 'Two bars',
      bars: 2,
      subdivisions: 1,
      hits: { kick: [0, 4], snare: [7], hiHat: [], rimshot: [] },
    });
    toStrudelEnsemble({ pitched: [], drums: [drums] }, exampleTiming);
    expect(audio.s).toHaveBeenCalledWith(
      '[bd ~ ~ ~ bd ~ ~ ~], [~ ~ ~ ~ ~ ~ ~ sd]',
    );
    expect(audio.pattern.slow).toHaveBeenCalledExactlyOnceWith(8);
    expect(audio.pattern.cps).toHaveBeenCalledExactlyOnceWith(100 / 60);
  });
  it('inherits one meter and sets tempo once on the combined pattern', () => {
    toStrudelEnsemble(
      {
        pitched: [{ track: timingChords, sound: 'triangle' }],
        drums: [timingDrums],
      },
      exampleTiming,
    );
    expect(audio.pattern.slow.mock.calls).toEqual([[4], [4]]);
    expect(audio.pattern.cps).toHaveBeenCalledExactlyOnceWith(100 / 60);
    expect(audio.stack).toHaveBeenCalledWith(audio.pattern, audio.pattern);
    expect(audio.pattern.play).not.toHaveBeenCalled();
  });
  it('keeps 4/4 and 7/4 bars different lengths without changing their pulse', () => {
    toStrudelEnsemble(
      {
        pitched: [{ track: timingChords, sound: 'triangle' }],
        drums: [sevenBeatDrums],
      },
      exampleTiming,
    );
    expect(audio.pattern.slow.mock.calls).toEqual([[4], [7]]);
    expect(audio.pattern.cps).toHaveBeenCalledTimes(1);
    expect(audio.s).toHaveBeenCalledWith(
      '[bd ~ ~ ~ bd ~ ~], [~ ~ sd ~ ~ ~ sd], [hh hh hh hh hh hh hh]',
    );
  });
  it('inherits a changed global meter while preserving explicit overrides', () => {
    toStrudelEnsemble(
      {
        pitched: [{ track: timingChords, sound: 'triangle' }],
        drums: [sevenBeatDrums],
      },
      createTiming(90, timeSignature(3)),
    );
    expect(audio.pattern.slow.mock.calls).toEqual([[3], [7]]);
    expect(audio.pattern.cps).toHaveBeenCalledExactlyOnceWith(1.5);
  });
  it('renders fractional-beat polyrhythms', () => {
    toStrudelEnsemble(
      { pitched: [{ track: tripletTrack, sound: 'triangle' }], drums: [] },
      exampleTiming,
    );
    expect(audio.pattern.slow).toHaveBeenCalledWith(2 / 3);
  });
  it('initializes required drum samples and starts the ensemble once', async () => {
    await playTimedEnsemble(
      { pitched: [], drums: [timingDrums] },
      exampleTiming,
    );
    expect(audio.samples).toHaveBeenCalledWith(
      'github:tidalcycles/dirt-samples',
    );
    expect(audio.pattern.play).toHaveBeenCalledTimes(1);
  });
});
