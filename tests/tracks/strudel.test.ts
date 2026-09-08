import { beforeEach, describe, expect, it, vi } from 'vitest';

const audio = vi.hoisted(() => {
  const pattern = {
    sound: vi.fn(),
    gain: vi.fn(),
    release: vi.fn(),
    play: vi.fn(),
  };
  return {
    pattern,
    note: vi.fn(() => pattern),
    stack: vi.fn(() => pattern),
    initStrudel: vi.fn(async () => {}),
  };
});
vi.mock('@strudel/web', () => audio);

import { createTrack } from '../../src/tracks/lib/track.js';
import { toStrudelTrack } from '../../src/tracks/strudel.js';
import { exampleBassTrack } from '../../src/tracks/example.js';
import song from '../../src/songs/tracks.js';

beforeEach(() => {
  vi.clearAllMocks();
  audio.pattern.sound.mockReturnValue(audio.pattern);
  audio.pattern.gain.mockReturnValue(audio.pattern);
  audio.pattern.release.mockReturnValue(audio.pattern);
});

describe('track playback adapter', () => {
  it('renders the part with its own instrument and volume without starting audio', () => {
    toStrudelTrack(exampleBassTrack, 'sine');
    expect(audio.note).toHaveBeenCalledWith('<[c2] [g2] [f2] [a2]>');
    expect(audio.pattern.sound).toHaveBeenCalledWith('sine');
    expect(audio.pattern.gain).toHaveBeenCalledWith(0.4);
    expect(audio.initStrudel).not.toHaveBeenCalled();
    expect(audio.pattern.play).not.toHaveBeenCalled();
  });
  it('renders muted and empty tracks as silence', () => {
    toStrudelTrack(createTrack({ ...exampleBassTrack, muted: true }), 'sine');
    toStrudelTrack(createTrack({ name: 'Empty', steps: [] }), 'triangle');
    expect(audio.note.mock.calls).toEqual([['~'], ['~']]);
  });
  it('initializes audio and starts the example tracks together once', async () => {
    await song.play();
    expect(audio.initStrudel).toHaveBeenCalledTimes(1);
    expect(audio.note).toHaveBeenCalledTimes(2);
    expect(audio.stack).toHaveBeenCalledWith(audio.pattern, audio.pattern);
    expect(audio.pattern.play).toHaveBeenCalledTimes(1);
  });
});
