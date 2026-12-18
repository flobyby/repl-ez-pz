import { expect, it } from 'vitest';
import {
  durationIcon,
  instrumentIcons,
} from '../../src/composer/instrument-icons.js';
import { noteLengths } from '../../src/composer/lib/chord-timing.js';

it('provides distinct SVGs for each instrument and every named note and rest', () => {
  const icons = [
    ...Object.values(instrumentIcons),
    ...[...noteLengths.keys()].flatMap((n) => [
      durationIcon(n, false),
      durationIcon(n, true),
    ]),
  ];
  expect(new Set(icons).size).toBe(icons.length);
  for (const icon of icons)
    expect(icon).toMatch(/^data:image\/svg\+xml,%3Csvg/);
});
it('keeps numeric labels for custom durations', () => {
  expect(durationIcon(1.25, true)).toBeUndefined();
  expect(durationIcon(5, false)).toBeUndefined();
});
