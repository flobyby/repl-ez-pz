import { describe, expect, it } from 'vitest';
import { DrumKit, drumKits } from '../../src/drums/lib/kits.js';
import { drumLoops, getDrumLoop } from '../../src/drums/lib/loops.js';
import { toStrudelDrumLoop } from '../../src/drums/strudel.js';

describe('drum kits', () => {
  it('exposes named kit constants for every selector option', () => {
    expect(drumKits.map((kit) => kit.id)).toEqual(Object.values(DrumKit));
  });
  it('changes sounds without changing hit positions or bar lengths', () => {
    const rhythm = (notation: string) =>
      notation.replace(/[^\s[\],~]+/g, 'hit');
    for (const loop of drumLoops) {
      const original = rhythm(toStrudelDrumLoop(loop));
      for (const kit of drumKits)
        expect(rhythm(toStrudelDrumLoop(loop, kit.id))).toBe(original);
    }
  });
  it('uses distinct verified samples including rimshot articulations', () => {
    const loop = getDrumLoop('reggae.one-drop');
    expect(toStrudelDrumLoop(loop, DrumKit.TR808)).toContain('dirt808:5');
    expect(toStrudelDrumLoop(loop, DrumKit.TR909)).toContain('RolandTR909_rim');
    expect(toStrudelDrumLoop(loop, DrumKit.Acoustic)).toContain('gretsch:21');
    expect(toStrudelDrumLoop(loop, DrumKit.Acoustic)).toContain('gretsch:13');
  });
});
