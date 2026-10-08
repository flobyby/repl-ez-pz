import { describe, expect, it } from 'vitest';
import { Chord, voiceLead } from '../../src/index.js';
import { pitchHeight, voiceChord } from '../../src/voicings/lib/voicing.js';
import {
  exampleChords,
  exampleLedVoicings,
  exampleVoiceLeading,
} from '../../src/voice-leading/example.js';

const names = (pitches: ReturnType<typeof voiceChord>) =>
  pitches.map(({ note, octave }) => `${note}${octave}`);

describe('voiceLead', () => {
  it('keeps common tones and reduces movement in the example progression', () => {
    expect(exampleLedVoicings.map(names)).toEqual([
      ['C4', 'E4', 'G4'],
      ['B3', 'D4', 'G4'],
      ['C4', 'E4', 'A4'],
      ['C4', 'F4', 'A4'],
    ]);
    expect(exampleVoiceLeading.entries).toHaveLength(2);
  });

  it('chooses a minimum-movement candidate at each transition', () => {
    const chords = [Chord.major('B'), Chord.minor('D'), Chord.major('F#')];
    const led = voiceLead(chords);
    for (let index = 1; index < chords.length; index++) {
      const previous = led[index - 1];
      const cost = (pitches: ReturnType<typeof voiceChord>) =>
        pitches.reduce(
          (sum, pitch, voice) =>
            sum + Math.abs(pitchHeight(pitch) - pitchHeight(previous[voice])),
          0,
        );
      const costs: number[] = [];
      for (let octave = 2; octave <= 5; octave++) {
        for (let inversion = 0; inversion < 3; inversion++) {
          const candidate = voiceChord(chords[index], { octave, inversion });
          if (
            candidate.every(
              (pitch) => pitchHeight(pitch) >= 36 && pitchHeight(pitch) <= 71,
            )
          )
            costs.push(cost(candidate));
        }
      }
      expect(cost(led[index])).toBe(Math.min(...costs));
    }
  });

  it('honors inclusive bounds, crosses octaves, and supports seventh chords', () => {
    const options = {
      minPitch: { note: 'B', octave: 3 },
      maxPitch: { note: 'G', octave: 4 },
    } as const;
    expect(names(voiceLead([Chord.major('G')], options)[0])).toEqual([
      'B3',
      'D4',
      'G4',
    ]);
    const sevenths = voiceLead([Chord.major7('C'), Chord.major7('F')]);
    expect(sevenths.every((group) => group.length === 4)).toBe(true);
    expect(sevenths.map(names)).toEqual([
      ['C4', 'E4', 'G4', 'B4'],
      ['C4', 'E4', 'F4', 'A4'],
    ]);
  });

  it('handles empty input and repeated chords deterministically', () => {
    expect(voiceLead([])).toEqual([]);
    const chord = Chord.major('C');
    expect(voiceLead([chord, chord]).map(names)).toEqual([
      ['C4', 'E4', 'G4'],
      ['C4', 'E4', 'G4'],
    ]);
    expect(voiceLead(exampleChords)).toEqual(voiceLead(exampleChords));
  });

  it('rejects changing voice counts, invalid registers, and ranges that cannot fit a chord', () => {
    expect(() => voiceLead([Chord.major('C'), Chord.major7('C')])).toThrow(
      RangeError,
    );
    for (const octave of [NaN, Infinity, 0.5, Number.MAX_SAFE_INTEGER])
      expect(() => voiceLead(exampleChords, { octave })).toThrow(RangeError);
    expect(() =>
      voiceLead(exampleChords, { minPitch: { note: 'C', octave: 6 } }),
    ).toThrow(RangeError);
    expect(() =>
      voiceLead(exampleChords, { maxPitch: { note: 'C', octave: 20 } }),
    ).toThrow(RangeError);
    expect(() =>
      voiceLead(exampleChords, {
        minPitch: { note: 'C', octave: 4 },
        maxPitch: { note: 'F', octave: 4 },
      }),
    ).toThrow(RangeError);
  });

  it('returns independent pitches without mutating caller inputs', () => {
    const chords = Object.freeze([Chord.major('C')]);
    const options = Object.freeze({
      minPitch: Object.freeze({ note: 'C', octave: 3 } as const),
    });
    const first = voiceLead(chords, options);
    const second = voiceLead(chords, options);
    expect(first).toEqual(second);
    expect(first[0][0]).not.toBe(second[0][0]);
    expect(chords[0].notes).toEqual(['C', 'E', 'G']);
  });
});
