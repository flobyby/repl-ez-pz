import { describe, expect, it } from 'vitest';
import {
  drumLoops,
  getDrumLoop,
  drumLoopCyclesPerSecond,
} from '../../src/drums/lib/loops.js';
import { toStrudelDrumLoop } from '../../src/drums/strudel.js';

describe('drum loop catalog', () => {
  it('contains all seven requested loops with the correct meters', () => {
    expect(drumLoops.map((loop) => loop.id)).toEqual([
      'rock.simple',
      'rock.syncop',
      'rock.four-on-the-floor',
      'reggae',
      'reggae.one-drop',
      'trap',
      'waltz',
    ]);
    expect(drumLoops.map((loop) => loop.beatsPerBar)).toEqual([
      4, 4, 4, 4, 4, 4, 3,
    ]);
  });
  it('keeps every hit within its bar and avoids duplicate hits', () => {
    for (const loop of drumLoops) {
      expect(loop.bpm).toBeGreaterThan(0);
      for (const positions of Object.values(loop.hits)) {
        expect(new Set(positions).size).toBe(positions.length);
        for (const position of positions) {
          expect(Number.isInteger(position)).toBe(true);
          expect(position).toBeGreaterThanOrEqual(0);
          expect(position).toBeLessThan(loop.beatsPerBar * loop.subdivisions);
        }
      }
    }
  });
  it('distinguishes the three rock kick patterns and retains the backbeat', () => {
    expect(getDrumLoop('rock.simple').hits.kick).toEqual([0, 16]);
    expect(
      getDrumLoop('rock.syncop').hits.kick.some((hit) => hit % 8 !== 0),
    ).toBe(true);
    expect(getDrumLoop('rock.four-on-the-floor').hits.kick).toEqual([
      0, 8, 16, 24,
    ]);
    for (const loop of drumLoops.slice(0, 3))
      expect(loop.hits.snare).toEqual([8, 24]);
  });
  it('leaves beat one empty in One Drop and places kick and rimshot on three', () => {
    const loop = getDrumLoop('reggae.one-drop');
    expect(Object.values(loop.hits).flat()).not.toContain(0);
    expect(loop.hits.kick).toEqual([16]);
    expect(loop.hits.rimshot).toEqual([16]);
    expect(getDrumLoop('reggae').hits.kick).toContain(0);
  });
  it('includes 32nd-note rolls in trap hats and snares', () => {
    const { hiHat, snare } = getDrumLoop('trap').hits;
    for (const lane of [hiHat, snare])
      expect(lane).toEqual(expect.arrayContaining([28, 29, 30, 31]));
    expect(snare).toContain(16);
  });
  it('sets a three-beat waltz bar duration at the stated BPM', () => {
    const loop = getDrumLoop('waltz');
    expect(loop.hits.kick).toEqual([0]);
    expect(loop.hits.snare).toEqual([8, 16]);
    expect(loop.hits.hiHat).toEqual([0, 8, 16]);
    expect(drumLoopCyclesPerSecond(loop)).toBe(0.5);
    expect(drumLoopCyclesPerSecond(getDrumLoop('rock.four-on-the-floor'))).toBe(
      0.5,
    );
  });
});

describe('drum notation adapter', () => {
  it('uses the configured rimshot bank for reggae previews', () => {
    const notation = toStrudelDrumLoop(getDrumLoop('reggae.one-drop'));
    expect(notation).toContain('rm');
    expect(notation).not.toContain('rim');
  });
  it('places the rock kick at the correct positions in a full bar', () => {
    const lanes = toStrudelDrumLoop(getDrumLoop('rock.simple')).split(', ');
    expect(lanes).toHaveLength(3);
    const kick = lanes[0].slice(1, -1).split(' ');
    expect(kick).toHaveLength(32);
    expect(
      kick.flatMap((step, index) => (step === 'bd' ? [index] : [])),
    ).toEqual([0, 16]);
  });
  it('gives every waltz lane exactly three beats', () => {
    for (const lane of toStrudelDrumLoop(getDrumLoop('waltz')).split(', '))
      expect(lane.slice(1, -1).split(' ')).toHaveLength(24);
  });
});
