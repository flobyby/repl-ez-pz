import { drumLoops } from './drums/lib/loops.js';
import { DrumKit, drumKits } from './drums/lib/kits.js';
import { playDrumLoop, stopDrumLoop } from './drums/player.js';

const container = document.querySelector<HTMLDivElement>('#loops');
const status = document.querySelector<HTMLParagraphElement>('#status');
const stop = document.querySelector<HTMLButtonElement>('#stop');
if (!container || !status || !stop)
  throw new Error('The drum library page is missing a required element.');
const pageStatus = status;
let request = 0;
let activeLoop: string | undefined;

for (const beats of [4, 3] as const) {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = `${beats}/4`;
  section.append(heading);
  for (const loop of drumLoops.filter(
    (candidate) => candidate.beatsPerBar === beats,
  )) {
    const article = document.createElement('article');
    const title = document.createElement('h3');
    title.textContent = loop.name;
    const description = document.createElement('p');
    description.textContent = `${loop.bpm} BPM · ${loop.description}`;
    const button = document.createElement('button');
    const kitLabel = document.createElement('label');
    kitLabel.textContent = 'Drum kit ';
    const kitSelect = document.createElement('select');
    let selectedKit: DrumKit = DrumKit.Default;
    for (const kit of drumKits) {
      const option = document.createElement('option');
      option.value = kit.id;
      option.textContent = kit.name;
      kitSelect.append(option);
    }
    kitLabel.append(kitSelect);
    button.textContent = `Play ${loop.name}`;
    async function playSelectedKit(): Promise<void> {
      const current = ++request;
      activeLoop = loop.id;
      pageStatus.textContent = `Loading ${loop.name}…`;
      try {
        const started = await playDrumLoop(loop, selectedKit);
        if (current === request && started)
          pageStatus.textContent = `Playing: ${loop.name} (${beats}/4, ${loop.bpm} BPM)`;
      } catch (error) {
        if (current === request)
          pageStatus.textContent = `Unable to play ${loop.name}. Please try again.`;
        console.error(error);
      }
    }
    button.addEventListener('click', () => {
      void playSelectedKit();
    });
    kitSelect.addEventListener('change', () => {
      const kit = drumKits.find(
        (candidate) => candidate.id === kitSelect.value,
      );
      if (!kit) return;
      selectedKit = kit.id;
      if (activeLoop === loop.id) void playSelectedKit();
    });
    article.append(title, description, kitLabel, button);
    section.append(article);
  }
  container.append(section);
}
stop.addEventListener('click', () => {
  request += 1;
  activeLoop = undefined;
  stopDrumLoop();
  pageStatus.textContent = 'Stopped.';
});
