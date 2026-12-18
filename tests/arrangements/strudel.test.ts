import { afterEach, beforeEach, expect, it, vi } from 'vitest';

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
afterEach(() => vi.useRealTimers());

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

it('loads drums and waits for the notation parser before building patterns', async () => {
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
  const playback = playArrangement(exampleArrangement);
  expect(toStrudelEnsemble).not.toHaveBeenCalled();
  await playback;
  expect(toStrudelEnsemble).toHaveBeenCalled();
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

it('excludes every later loop while preserving repeats, breaks and the last onset', async () => {
  const core = (await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  )) as { pure(value: string): QueryPattern; silence: QueryPattern };
  const arrangement = createArrangement([
    { section: createSection({ name: 'Notes', bars: 1 }), repeat: 2 },
    { section: createSection({ name: 'Break', bars: 1 }) },
    { section: createSection({ name: 'Ending', bars: 1 }) },
  ]);
  for (const pattern of [
    core.pure('a').slow(3),
    core.silence,
    core.pure('b').slow(3),
  ])
    vi.mocked(toStrudelEnsemble).mockReturnValueOnce(
      pattern as unknown as ReturnType<typeof toStrudelEnsemble>,
    );
  const rendered = toStrudelArrangement(arrangement, undefined, {
    mode: 'once',
  }) as unknown as QueryPattern;
  expect(
    rendered
      .queryArc(0, 48)
      .map((event) => [Number(event.whole.begin), event.value]),
  ).toEqual([
    [0, 'a'],
    [3, 'a'],
    [4, 'a'],
    [7, 'a'],
    [12, 'b'],
    [15, 'b'],
  ]);
  expect(rendered.queryArc(16, 1000)).toEqual([]);
});

function mockEngine() {
  const scheduler = { now: vi.fn(() => 0), started: true };
  const engine = {
    scheduler,
    setCps: vi.fn(),
    setPattern: vi.fn(async () => {}),
    stop: vi.fn(() => {
      scheduler.started = false;
    }),
  };
  vi.mocked(initializeTimedAudio).mockResolvedValueOnce(engine);
  return engine;
}

it('finishes a silent arrangement by audio time, even if wall time advances first', async () => {
  vi.useFakeTimers();
  const core = (await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  )) as { silence: QueryPattern };
  vi.mocked(toStrudelEnsemble).mockReturnValueOnce(
    core.silence as unknown as ReturnType<typeof toStrudelEnsemble>,
  );
  const engine = mockEngine();
  const onEnded = vi.fn();
  const arrangement = createArrangement([
    { section: createSection({ name: 'Silent', bars: 1 }), repeat: 2 },
  ]);
  await playArrangement(arrangement, undefined, { mode: 'once', onEnded });
  expect(engine.setCps).toHaveBeenCalledWith(arrangement.timing.bpm / 60);
  expect(engine.setPattern).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(engine.stop).not.toHaveBeenCalled();
  engine.scheduler.now.mockReturnValue(7.99);
  await vi.advanceTimersByTimeAsync(100);
  expect(onEnded).not.toHaveBeenCalled();
  engine.scheduler.now.mockReturnValue(8);
  await vi.advanceTimersByTimeAsync(100);
  expect(engine.stop).toHaveBeenCalledOnce();
  expect(onEnded).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

it('does not report completion or stop again after manual Stop', async () => {
  vi.useFakeTimers();
  const engine = mockEngine();
  const onEnded = vi.fn();
  await playArrangement(exampleArrangement, undefined, {
    mode: 'once',
    onEnded,
  });
  engine.stop();
  await vi.advanceTimersByTimeAsync(100_000);
  expect(engine.stop).toHaveBeenCalledOnce();
  expect(onEnded).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('cancels one-shot playback while audio is loading', async () => {
  const engine = mockEngine();
  const controller = new AbortController();
  const playback = playArrangement(exampleArrangement, undefined, {
    mode: 'once',
    signal: controller.signal,
  });
  controller.abort();
  await playback;
  expect(engine.setPattern).not.toHaveBeenCalled();
});

it('aborts active playback without reporting natural completion', async () => {
  vi.useFakeTimers();
  const engine = mockEngine();
  const controller = new AbortController();
  const onEnded = vi.fn();
  await playArrangement(exampleArrangement, undefined, {
    mode: 'once',
    signal: controller.signal,
    onEnded,
  });
  controller.abort();
  await vi.advanceTimersByTimeAsync(100);
  expect(engine.stop).toHaveBeenCalledOnce();
  expect(onEnded).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('stops only its own engine when another arrangement has started', async () => {
  vi.useFakeTimers();
  const first = mockEngine();
  await playArrangement(exampleArrangement, undefined, { mode: 'once' });
  const second = mockEngine();
  await playArrangement(exampleArrangement, undefined, { mode: 'once' });
  first.scheduler.now.mockReturnValue(60);
  await vi.advanceTimersByTimeAsync(100);
  expect(first.stop).toHaveBeenCalledOnce();
  expect(second.stop).not.toHaveBeenCalled();
  second.stop();
  await vi.advanceTimersByTimeAsync(100);
});

it('can cancel a pending stop and finish at the end of a later pass', async () => {
  vi.useFakeTimers();
  const engine = mockEngine();
  const onEnded = vi.fn();
  let toggle!: (enabled: boolean) => void;
  const arrangement = createArrangement([
    { section: createSection({ name: 'Verse', bars: 1 }), repeat: 2 },
  ]);
  await playArrangement(arrangement, undefined, {
    mode: 'once',
    onEnded,
    onLoopControl: (set) => {
      toggle = set;
    },
  });
  toggle(true);
  engine.scheduler.now.mockReturnValue(10);
  await vi.advanceTimersByTimeAsync(100);
  toggle(false);
  engine.scheduler.now.mockReturnValue(15.99);
  await vi.advanceTimersByTimeAsync(100);
  expect(onEnded).not.toHaveBeenCalled();
  engine.scheduler.now.mockReturnValue(16);
  await vi.advanceTimersByTimeAsync(100);
  expect(onEnded).toHaveBeenCalledOnce();
  expect(engine.stop).toHaveBeenCalledOnce();
});
