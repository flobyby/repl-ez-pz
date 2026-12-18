import { describe, expect, it } from 'vitest';
import { Chord, voiceLead } from '../../src/index.js';
import { pitchHeight, voiceChord } from '../../src/voicings/lib/voicing.js';
import {
  exampleChords,
  exampleLedVoicings,
  exampleVoiceLeading,
  exampleLoopChords,
} from '../../src/voice-leading/example.js';

const names = (pitches: ReturnType<typeof voiceChord>) =>
  pitches.map(({ note, octave }) => `${note}${octave}`);

describe('voiceLead', () => {
  it('uses bounded drop-2 candidates with either strategy and loop optimization', () => {
    for (const strategy of ['greedy', 'global'] as const) {
      const led = voiceLead(exampleChords, {
        spacing: 'drop2',
        strategy,
        loop: strategy === 'global',
      });
      expect(led[0]).toEqual(
        voiceChord(exampleChords[0], { spacing: 'drop2' }),
      );
      for (const [index, group] of led.entries()) {
        expect(
          group.every(
            (pitch) => pitchHeight(pitch) >= 36 && pitchHeight(pitch) <= 71,
          ),
        ).toBe(true);
        expect(group.map((pitch) => pitch.note).sort()).toEqual(
          [...exampleChords[index].notes].sort(),
        );
        expect(pitchHeight(group[2]) - pitchHeight(group[0])).toBeGreaterThan(
          12,
        );
      }
    }
    expect(() =>
      voiceLead([Chord.major('C')], {
        spacing: 'drop2',
        minPitch: { note: 'C', octave: 4 },
        maxPitch: { note: 'B', octave: 4 },
      }),
    ).toThrow(RangeError);
  });
  it('reduces total loop movement and retains the same opening voicing', () => {
    const greedy = voiceLead(exampleLoopChords);
    const global = voiceLead(exampleLoopChords, {
      strategy: 'global',
      loop: true,
    });
    const cost = (groups: typeof greedy) =>
      groups.reduce(
        (sum, group, index) =>
          sum +
          group.reduce(
            (total, pitch, voice) =>
              total +
              Math.abs(
                pitchHeight(pitch) -
                  pitchHeight(groups[(index + 1) % groups.length][voice]),
              ),
            0,
          ),
        0,
      );
    expect(cost(greedy)).toBe(24);
    expect(cost(global)).toBe(12);
    expect(global[0]).toEqual(greedy[0]);
    expect(global.at(-1)).toEqual(global[0]);
  });

  it('matches exhaustive minimum costs for linear and looping phrases', () => {
    const chords = [Chord.major('C'), Chord.major('D'), Chord.major('F')];
    const options = { maxPitch: { note: 'B', octave: 4 } } as const;
    const first = voiceLead(chords, options)[0];
    const distance = (a: typeof first, b: typeof first) =>
      a.reduce(
        (sum, pitch, voice) =>
          sum + Math.abs(pitchHeight(pitch) - pitchHeight(b[voice])),
        0,
      );
    const candidates = chords.slice(1).map((chord) => {
      const result: (typeof first)[] = [];
      for (let octave = 2; octave <= 4; octave++)
        for (let inversion = 0; inversion < 3; inversion++) {
          const group = voiceChord(chord, { octave, inversion });
          if (
            group.every(
              (pitch) => pitchHeight(pitch) >= 36 && pitchHeight(pitch) <= 59,
            )
          )
            result.push(group);
        }
      return result;
    });
    for (const loop of [false, true]) {
      const costs = candidates[0].flatMap((second) =>
        candidates[1].map(
          (third) =>
            distance(first, second) +
            distance(second, third) +
            (loop ? distance(third, first) : 0),
        ),
      );
      const led = voiceLead(chords, { ...options, strategy: 'global', loop });
      const cost =
        distance(led[0], led[1]) +
        distance(led[1], led[2]) +
        (loop ? distance(led[2], led[0]) : 0);
      expect(cost).toBe(Math.min(...costs));
      expect(led[0]).toEqual(first);
      expect(
        voiceLead(chords, { ...options, strategy: 'global', loop }),
      ).toEqual(led);
    }
  });

  it('supports empty and single-chord global loops and consistent seventh voices', () => {
    const options = { strategy: 'global', loop: true } as const;
    expect(voiceLead([], options)).toEqual([]);
    expect(voiceLead([Chord.major('C')], options)).toEqual([
      voiceChord(Chord.major('C')),
    ]);
    expect(
      voiceLead([Chord.major7('C'), Chord.major7('F')], options).every(
        (group) => group.length === 4,
      ),
    ).toBe(true);
    expect(() => voiceLead(exampleLoopChords, { loop: true })).toThrow(
      RangeError,
    );
  });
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

it('keeps common pitches when voices enter and leave', () => {
  const chords = [Chord.major('C'), Chord.major9('C'), Chord.major('C')];
  const voices = voiceLead(chords, {
    allowMixedSizes: true,
    strategy: 'global',
    loop: true,
  });
  expect(voices[1]).toEqual(expect.arrayContaining([...voices[0]]));
  expect(voices[2]).toEqual(voices[0]);
});
