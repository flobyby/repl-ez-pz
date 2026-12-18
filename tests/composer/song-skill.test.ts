import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { arrangementDurationInBeats } from '../../src/arrangements/lib/arrangement.js';
import {
  projectArrangement,
  readProject,
  serializeProject,
} from '../../src/composer/lib/project.js';

function validateSong(text: string) {
  const song = readProject(text);
  expect(readProject(serializeProject(song))).toEqual(song);
  const arrangement = projectArrangement(song);
  expect(
    arrangement.entries.some(
      ({ section }) =>
        section.tracks.some(
          (track) =>
            !track.muted &&
            track.gain > 0 &&
            track.steps.some((step) => step.pitches.length > 0),
        ) ||
        section.drums.some(
          (track) =>
            !track.muted &&
            track.gain > 0 &&
            Object.values(track.hits).some((hits) => hits.length > 0),
        ),
    ),
    'The arrangement needs at least one unmuted note or drum hit',
  ).toBe(true);
  return arrangement;
}

it('imports the complete example from the downloadable skill', () => {
  const markdown = readFileSync(
    new URL('../../public/skills/repl-ez-pz-song/SKILL.md', import.meta.url),
    'utf8',
  );
  const example = markdown.split('```json')[1].split('```')[0];
  const arrangement = validateSong(example);
  expect(arrangementDurationInBeats(arrangement)).toBe(32);
  expect(
    arrangement.entries.map(({ section }) => [
      section.tracks.length,
      section.drums.length,
    ]),
  ).toEqual([
    [1, 0],
    [2, 1],
    [1, 0],
  ]);
});

const file = process.env.SONG_JSON;
if (file)
  it('imports the supplied song', () => {
    const arrangement = validateSong(readFileSync(file, 'utf8'));
    console.info(
      `${arrangementDurationInBeats(arrangement) / 4} bars at ${arrangement.timing.bpm} BPM`,
    );
  });
