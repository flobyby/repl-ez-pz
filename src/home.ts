import type { Song } from './song.js';
import { SongPlayer } from './song-player.js';

type SongModule = { default: Song };

const songModules = import.meta.glob<SongModule>('./songs/*.ts', {
  eager: true,
});

const songList = document.querySelector<HTMLUListElement>('#songs');
const status = document.querySelector<HTMLParagraphElement>('#status');
const stopButton = document.querySelector<HTMLButtonElement>('#stop');
const player = new SongPlayer(async () => {
  const { hush } = await import('@strudel/web');

  hush();
});

if (songList === null || status === null || stopButton === null) {
  throw new Error('The home page is missing a required element.');
}

const songs = Object.values(songModules)
  .map(({ default: song }) => song)
  .sort((left, right) => left.title.localeCompare(right.title));

for (const song of songs) {
  const item = document.createElement('li');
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
