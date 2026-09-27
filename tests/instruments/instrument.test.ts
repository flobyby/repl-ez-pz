import { expect, it } from 'vitest';
import { bass, guitar, piano } from '../../src/instruments/lib/instrument.js';
import { createSection } from '../../src/sections/lib/section.js';
import { createArrangement } from '../../src/arrangements/lib/arrangement.js';
import { beats, timeSignature } from '../../src/timing/lib/timing.js';

it('builds named, playable tracks with conservative default gain', () => {
  for (const helper of [bass, guitar, piano]) {
    const track = helper({ steps: [] });
    expect(track.name).toBe(track.instrument);
    expect(track.gain).toBe(0.3);
    expect(track.muted).toBe(false);
  }
});

it('preserves explicit track options and snapshots pitches through arrangements', () => {
  const pitch = { note: 'C' as const, octave: 2 };
  const part = bass({
    name: 'Low end',
    steps: [{ pitches: [pitch] }],
    gain: 0.2,
    muted: true,
    stepDuration: beats(2),
    timeSignature: timeSignature(3),
  });
  pitch.octave = 5;
  const arrangement = createArrangement([
    { section: createSection({ name: 'Verse', bars: 2, tracks: [part] }) },
  ]);
  expect(arrangement.entries[0].section.tracks[0]).toEqual(part);
  expect(part.steps[0].pitches[0].octave).toBe(2);
  expect(part).toMatchObject({
    instrument: 'bass',
    name: 'Low end',
    gain: 0.2,
    muted: true,
    stepDuration: beats(2),
    timeSignature: timeSignature(3),
  });
  expect(() => guitar({ steps: [], gain: -1 })).toThrow(RangeError);
});
