import { drumLoops } from './drums/lib/loops.js';
import { playDrumLoop, stopDrumLoop } from './drums/player.js';

const container = document.querySelector<HTMLDivElement>('#loops');
const status = document.querySelector<HTMLParagraphElement>('#status');
const stop = document.querySelector<HTMLButtonElement>('#stop');
if (!container || !status || !stop)
  throw new Error('The drum library page is missing a required element.');
const pageStatus = status;
let request = 0;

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
    button.textContent = `Play ${loop.name}`;
    button.addEventListener('click', async () => {
      const current = ++request;
      pageStatus.textContent = `Loading ${loop.name}…`;
      try {
        const started = await playDrumLoop(loop);
        if (current === request && started)
          pageStatus.textContent = `Playing: ${loop.name} (${beats}/4, ${loop.bpm} BPM)`;
      } catch (error) {
        if (current === request)
          pageStatus.textContent = `Unable to play ${loop.name}. Please try again.`;
        console.error(error);
      }
    });
    article.append(title, description, button);
    section.append(article);
  }
  container.append(section);
}
stop.addEventListener('click', () => {
  request += 1;
  stopDrumLoop();
  pageStatus.textContent = 'Stopped.';
});
