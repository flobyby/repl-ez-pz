import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { DiscoveryTour } from '../../src/discovery/lib/tour.js';
import { discoverySteps } from '../../src/discovery/example.js';

it('stays closed until explicitly started and does not navigate while closed', () => {
  const tour = new DiscoveryTour(discoverySteps);
  expect(tour.current).toBeNull();
  tour.next();
  tour.back();
  expect(tour.index).toBeNull();
  tour.start();
  expect(tour.current).toEqual(discoverySteps[0]);
});

it('moves backward and forward, finishes, and can restart after dismissal', () => {
  const tour = new DiscoveryTour(discoverySteps);
  tour.start();
  tour.back();
  expect(tour.index).toBe(0);
  tour.next();
  expect(tour.current).toEqual(discoverySteps[1]);
  tour.back();
  expect(tour.index).toBe(0);
  for (let index = 0; index < discoverySteps.length; index++) tour.next();
  expect(tour.current).toBeNull();
  tour.start();
  tour.next();
  tour.close();
  expect(tour.current).toBeNull();
  tour.start();
  expect(tour.index).toBe(0);
});

it('supports a one-step tour and rejects an empty tour', () => {
  expect(() => new DiscoveryTour([])).toThrow(RangeError);
  const tour = new DiscoveryTour([discoverySteps[0]]);
  tour.start();
  tour.next();
  expect(tour.current).toBeNull();
});

it('keeps tour demo links aligned with automatically discovered song modules', () => {
  for (const step of discoverySteps) {
    if (step.link.href.startsWith('#song-')) {
      const slug = step.link.href.slice('#song-'.length);
      expect(
        existsSync(new URL(`../../src/songs/${slug}.ts`, import.meta.url)),
      ).toBe(true);
    } else if (step.link.href.startsWith('/')) {
      expect(
        existsSync(
          new URL(`../../${step.link.href.slice(1)}`, import.meta.url),
        ),
      ).toBe(true);
    } else {
      expect(step.link.href).toBe('#songs');
    }
  }
});
