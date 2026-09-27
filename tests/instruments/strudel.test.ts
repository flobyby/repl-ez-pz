import { beforeEach, expect, it, vi } from 'vitest';
const audio = vi.hoisted(() => {
  const pattern = {
    sound: vi.fn(),
    gain: vi.fn(),
    attack: vi.fn(),
    release: vi.fn(),
    lpf: vi.fn(),
  };
  return { pattern, note: vi.fn(() => pattern) };
});
vi.mock('@strudel/web', () => audio);
import { bass, guitar, piano } from '../../src/instruments/lib/instrument.js';
import { toStrudelTrack } from '../../src/tracks/strudel.js';

beforeEach(() => {
  vi.clearAllMocks();
  for (const method of Object.values(audio.pattern))
    method.mockReturnValue(audio.pattern);
});

it('resolves instrument roles to built-in synths and envelopes', () => {
  for (const helper of [bass, guitar, piano])
    toStrudelTrack(helper({ steps: [] }));
  expect(audio.pattern.sound.mock.calls).toEqual([
    ['sine'],
    ['sawtooth'],
    ['triangle'],
  ]);
  expect(audio.pattern.attack).toHaveBeenCalledTimes(3);
  expect(audio.pattern.release).toHaveBeenCalledTimes(3);
  expect(audio.pattern.lpf).toHaveBeenCalledTimes(3);
});

it('lets an explicit sound override the instrument preset', () => {
  toStrudelTrack(piano({ steps: [] }), 'square');
  expect(audio.pattern.sound).toHaveBeenCalledWith('square');
  expect(audio.pattern.attack).not.toHaveBeenCalled();
});
