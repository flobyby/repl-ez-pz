import {
  availablePacks,
  installedSoundGroups,
  type Sound,
} from './sounds/catalog.js';
import { playSoundPreview, stopSoundPreview } from './sounds/player.js';

const installedContainer = document.querySelector<HTMLDivElement>('#installed');
const packsContainer =
  document.querySelector<HTMLUListElement>('#available-packs');
const status = document.querySelector<HTMLParagraphElement>('#status');
const stopButton = document.querySelector<HTMLButtonElement>('#stop');

if (
  installedContainer === null ||
  packsContainer === null ||
  status === null ||
  stopButton === null
) {
  throw new Error('The sound library page is missing a required element.');
}

const pageStatus = status;

function createSoundButton(sound: Sound): HTMLButtonElement {
  const button = document.createElement('button');

  button.textContent = `Play ${sound.label}`;
  button.addEventListener('click', async () => {
    button.disabled = true;
    pageStatus.textContent = `Loading ${sound.label}...`;

    try {
      await playSoundPreview(sound);
      pageStatus.textContent = `Playing: ${sound.label}`;
    } catch (error) {
      pageStatus.textContent = `Unable to play ${sound.label}.`;
      console.error(error);
    } finally {
      button.disabled = false;
    }
  });

  return button;
}

for (const group of installedSoundGroups) {
  const section = document.createElement('section');
  const title = document.createElement('h2');
  const list = document.createElement('ul');

  title.textContent = group.title;
  for (const sound of group.sounds) {
    const item = document.createElement('li');

    item.append(createSoundButton(sound));
    list.append(item);
  }

  section.append(title, list);
  installedContainer.append(section);
}

for (const pack of availablePacks) {
  const item = document.createElement('li');

  item.textContent = `${pack.name} — ${pack.description} (${pack.status})`;
  packsContainer.append(item);
}

stopButton.addEventListener('click', () => {
  stopSoundPreview();
  pageStatus.textContent = 'Stopped.';
});
