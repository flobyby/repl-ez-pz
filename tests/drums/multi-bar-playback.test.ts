import { expect, it, vi } from 'vitest';

// Query the installed pure engine without initializing browser audio.
vi.mock('@strudel/web', async () => {
  const core = await import(
    new URL('../../node_modules/@strudel/core/pattern.mjs', import.meta.url)
      .href
  );
  for (const method of ['gain', 'cps'])
    core.Pattern.prototype[method] = function () {
      return this;
    };
  // Only the regular grid syntax emitted by our drum serializer is needed here.
  const s = (value: string) =>
    core.stack(
      ...value.split(', ').map((lane) =>
        core.fastcat(
          ...lane
            .replace(/^\[|\]$/g, '')
            .split(' ')
            .map((slot) => (slot === '~' ? core.silence : core.pure(slot))),
        ),
      ),
    );
  return { ...core, s, initStrudel: vi.fn(), samples: vi.fn() };
});

import { toStrudelEnsemble } from '../../src/timing/strudel.js';
import { toStrudelSection } from '../../src/sections/strudel.js';
import { createDrumTrack } from '../../src/tracks/lib/drum-track.js';
import { createSection } from '../../src/sections/lib/section.js';
import { createTiming } from '../../src/timing/lib/timing.js';

interface QueryPattern {
  queryArc(
    start: number,
    end: number,
  ): { whole: { begin: { valueOf(): number } }; value: string }[];
}
const drums = createDrumTrack({
  name: 'Two-bar phrase',
  bars: 2,
  subdivisions: 1,
  hits: { kick: [0, 4], snare: [7], hiHat: [], rimshot: [] },
});
function onsets(pattern: unknown, end: number) {
  return (pattern as QueryPattern)
    .queryArc(0, end)
    .map((event) => [Number(event.whole.begin), event.value])
    .sort((a, b) => Number(a[0]) - Number(b[0]));
}

it('plays second-bar hits at their beat offsets and loops the complete phrase', () => {
  expect(
    onsets(
      toStrudelEnsemble({ pitched: [], drums: [drums] }, createTiming()),
      16,
    ),
  ).toEqual([
    [0, 'bd'],
    [4, 'bd'],
    [7, 'sd'],
    [8, 'bd'],
    [12, 'bd'],
    [15, 'sd'],
  ]);
});

it('restarts the phrase at shorter section boundaries and discards later-bar hits', () => {
  const section = createSection({ name: 'One bar', bars: 1, drums: [drums] });
  expect(section.drums[0].bars).toBe(2);
  expect(onsets(toStrudelSection(section, createTiming()), 12)).toEqual([
    [0, 'bd'],
    [4, 'bd'],
    [8, 'bd'],
  ]);
});
