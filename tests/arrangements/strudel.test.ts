import { beforeEach, expect, it, vi } from 'vitest';

const audio = vi.hoisted(() => ({ cps: vi.fn(), play: vi.fn() }));
vi.mock('@strudel/web', async () => {
  const core = await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  );
  // Browser-only controls are stubs; timing operations use the real engine.
  core.Pattern.prototype.cps = function (value: number) {
    audio.cps(value);
    return this;
  };
  core.Pattern.prototype.play = audio.play;
  return core;
});
vi.mock('../../src/timing/strudel.js', () => ({
  toStrudelEnsemble: vi.fn(),
  initializeTimedAudio: vi.fn(async () => {}),
}));

import {
  toStrudelEnsemble,
  initializeTimedAudio,
} from '../../src/timing/strudel.js';
import {
  playArrangement,
  toStrudelArrangement,
} from '../../src/arrangements/strudel.js';
import { createArrangement } from '../../src/arrangements/lib/arrangement.js';
import { createSection } from '../../src/sections/lib/section.js';
import { exampleArrangement } from '../../src/arrangements/example.js';

interface QueryPattern {
  slow(factor: number): QueryPattern;
  queryArc(
    start: number,
    end: number,
  ): { whole: { begin: { valueOf(): number } }; value: string }[];
}
beforeEach(() => vi.clearAllMocks());

it('keeps unequal section durations, repeats, silence, and phase resets across song loops', async () => {
  const core = (await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  )) as { pure(value: string): QueryPattern; silence: QueryPattern };
  const patterns = [
    core.pure('a').slow(7),
    core.silence,
    core.pure('b').slow(3),
  ];
  for (const pattern of patterns)
    vi.mocked(toStrudelEnsemble).mockReturnValueOnce(
      pattern as unknown as ReturnType<typeof toStrudelEnsemble>,
    );
  const arrangement = createArrangement([
    { section: createSection({ name: 'A', bars: 2 }), repeat: 2 },
    { section: createSection({ name: 'Break', bars: 1 }) },
    { section: createSection({ name: 'B', bars: 1 }) },
  ]);
  const rendered = toStrudelArrangement(arrangement) as unknown as QueryPattern;
  const starts = rendered
    .queryArc(0, 48)
    .sort((a, b) => Number(a.whole.begin) - Number(b.whole.begin))
    .map((event) => [Number(event.whole.begin), event.value]);
  expect(starts).toEqual([
    [0, 'a'],
    [7, 'a'],
    [8, 'a'],
    [15, 'a'],
    [20, 'b'],
    [23, 'b'],
    [24, 'a'],
    [31, 'a'],
    [32, 'a'],
    [39, 'a'],
    [44, 'b'],
    [47, 'b'],
  ]);
});

it('loads drums from all sections before playback', async () => {
  const core = (await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  )) as {
    pure(value: string): QueryPattern;
    Pattern: { prototype: { play(): unknown } };
  };
  vi.mocked(toStrudelEnsemble).mockReturnValue(
    core.pure('note') as unknown as ReturnType<typeof toStrudelEnsemble>,
  );
  await playArrangement(exampleArrangement);
  expect(initializeTimedAudio).toHaveBeenCalledWith({
    pitched: [],
    drums: exampleArrangement.entries.flatMap(({ section }) => section.drums),
  });
  expect(audio.play).toHaveBeenCalledTimes(1);
  expect(audio.cps).toHaveBeenCalledWith(100 / 60);
  expect(
    vi.mocked(initializeTimedAudio).mock.invocationCallOrder[0],
  ).toBeLessThan(audio.play.mock.invocationCallOrder[0]);
});

it('rejects invalid input before audio initialization', async () => {
  await expect(
    playArrangement({ ...exampleArrangement, entries: [] }),
  ).rejects.toThrow(RangeError);
  expect(initializeTimedAudio).not.toHaveBeenCalled();
});
