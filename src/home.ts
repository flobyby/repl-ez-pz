import type { Song } from './song.js';
import { SongPlayer } from './song-player.js';
import { mountDiscoveryTour } from './discovery/tour.js';

type SongModule = { default: Song };

const songModules = import.meta.glob<SongModule>('./songs/*.ts', {
  eager: true,
});

const songList = document.querySelector<HTMLUListElement>('#songs');
const status = document.querySelector<HTMLParagraphElement>('#status');
const stopButton = document.querySelector<HTMLButtonElement>('#stop');
const tourButton = document.querySelector<HTMLButtonElement>('#discover');
const player = new SongPlayer(
  async () => {
    const { hush } = await import('@strudel/web');

    hush();
  },
  (song) => {
    if (status) status.textContent = `Finished: ${song.title}`;
  },
);

if (
  songList === null ||
  status === null ||
  stopButton === null ||
  tourButton === null
) {
  throw new Error('The home page is missing a required element.');
}
mountDiscoveryTour(tourButton);

const songs = Object.entries(songModules)
  .map(([path, { default: song }]) => ({
    song,
    id: `song-${path.slice('./songs/'.length, -3)}`,
  }))
  .sort((left, right) => left.song.title.localeCompare(right.song.title));

for (const { song, id } of songs) {
  const item = document.createElement('li');
  item.id = id;
  item.tabIndex = -1;
  const title = document.createElement('h2');
  const description = document.createElement('p');
  const button = document.createElement('button');

  title.textContent = song.title;
  description.textContent = song.description;
  button.textContent = 'Play';
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = `Playing: ${song.title}`;

    try {
      await player.play(song);
    } catch (error) {
      status.textContent = `Unable to play ${song.title}.`;
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  item.append(title, description, button);
  songList.append(item);
}

stopButton.addEventListener('click', async () => {
  await player.stop();
  status.textContent = 'Stopped.';
});
