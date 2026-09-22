import { expect, it, vi } from 'vitest';

// Use the installed pure engine source; the package's bundled entry imports browser audio.
vi.mock('@strudel/web', async () => {
  const source = new URL(
    '../../node_modules/@strudel/core/pattern.mjs',
    import.meta.url,
  ).href;
  return import(source);
});
vi.mock('../../src/timing/strudel.js', () => ({
  toStrudelEnsemble: vi.fn(),
  initializeTimedAudio: vi.fn(),
}));

import { toStrudelEnsemble } from '../../src/timing/strudel.js';
import { toStrudelSection } from '../../src/sections/strudel.js';
import { createSection } from '../../src/sections/lib/section.js';
import { createTiming } from '../../src/timing/lib/timing.js';

interface QueryPattern {
  slow(factor: number): QueryPattern;
  queryArc(
    start: number,
    end: number,
  ): { whole: { begin: { valueOf(): number } }; value: string }[];
}

it('restarts a seven-beat part at each eight-beat section boundary in the real engine', async () => {
  const source = new URL(
    '../../node_modules/@strudel/core/pattern.mjs',
    import.meta.url,
  ).href;
  const core = (await import(source)) as { pure(value: string): QueryPattern };
  const inner = core.pure('kick').slow(7);
  vi.mocked(toStrudelEnsemble).mockReturnValue(
    inner as unknown as ReturnType<typeof toStrudelEnsemble>,
  );
  const rendered = toStrudelSection(
    createSection({ name: 'Boundary', bars: 2 }),
    createTiming(),
  ) as unknown as QueryPattern;
  expect(
    rendered.queryArc(0, 24).map((event) => Number(event.whole.begin)),
  ).toEqual([0, 7, 8, 15, 16, 23]);
});
