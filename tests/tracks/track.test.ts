import { describe, expect, it } from 'vitest';
import { polyphony } from '../../src/polyphony/lib/polyphony.js';
import { createTrack } from '../../src/tracks/lib/track.js';
import { exampleTracks } from '../../src/tracks/example.js';

describe('createTrack', () => {
  it('preserves notes, polyphonic chords, and rests in order', () => {
    const steps = [
      polyphony([{ note: 'C', octave: 2 }]),
      polyphony([]),
      polyphony([
        { note: 'E', octave: 4 },
        { note: 'G', octave: 4 },
      ]),
    ];
    expect(createTrack({ name: 'Part', steps })).toEqual({
      name: 'Part',
      steps,
      gain: 1,
      muted: false,
    });
  });
  it('supports an empty track and explicit mute and gain settings', () => {
    expect(
      createTrack({ name: 'Silent', steps: [], gain: 0, muted: true }),
    ).toEqual({ name: 'Silent', steps: [], gain: 0, muted: true });
  });
  it('isolates the track from later edits to the source', () => {
    const pitch = { note: 'C' as const, octave: 4 };
    const steps = [{ pitches: [pitch] }];
    const track = createTrack({ name: 'Part', steps });
    pitch.octave = 5;
    steps.pop();
    expect(track.steps).toEqual([{ pitches: [{ note: 'C', octave: 4 }] }]);
  });
  it('rejects blank names and invalid volume', () => {
    expect(() => createTrack({ name: '  ', steps: [] })).toThrow(RangeError);
    for (const gain of [-0.1, 1.1, NaN, Infinity]) {
      expect(() => createTrack({ name: 'Part', steps: [], gain })).toThrow(
        RangeError,
      );
    }
  });
  it('provides synchronized chord and bass example parts', () => {
    expect(exampleTracks.map((track) => track.steps.length)).toEqual([4, 4]);
    expect(exampleTracks[1].steps.map((step) => step.pitches)).toEqual([
      [{ note: 'C', octave: 2 }],
      [{ note: 'G', octave: 2 }],
      [{ note: 'F', octave: 2 }],
      [{ note: 'A', octave: 2 }],
    ]);
  });
});
