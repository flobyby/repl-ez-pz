import { discoverySteps } from './example.js';
import { DiscoveryTour } from './lib/tour.js';
import './tour.css';

/** Native dialog supplies modal focus containment and Escape-to-close. */
export function mountDiscoveryTour(
  trigger: HTMLButtonElement,
  revealDemo?: (id: string) => void,
): void {
  const tour = new DiscoveryTour(discoverySteps);
  const dialog = document.createElement('dialog');
  dialog.className = 'discovery-tour';
  dialog.setAttribute('aria-labelledby', 'discovery-title');
  const content = document.createElement('div');
  content.setAttribute('aria-live', 'polite');
  content.setAttribute('aria-atomic', 'true');
  const progress = document.createElement('p');
  const title = document.createElement('h2');
  title.id = 'discovery-title';
  const description = document.createElement('p');
  const link = document.createElement('a');
  const controls = document.createElement('div');
  controls.className = 'discovery-controls';
  const back = document.createElement('button');
  back.textContent = 'Back';
  const next = document.createElement('button');
  const close = document.createElement('button');
  close.textContent = 'Close tour';
  content.append(progress, title, description);
  controls.append(back, next, close);
  dialog.append(content, link, controls);
  document.body.append(dialog);

  function render(): void {
    const step = tour.current;
    if (step === null) {
      dialog.close();
      return;
    }
    progress.textContent = `Step ${(tour.index ?? 0) + 1} of ${tour.steps.length}`;
    title.textContent = step.title;
    description.textContent = step.description;
    link.textContent = step.link.label;
    link.href = step.link.href;
    back.disabled = tour.index === 0;
    next.textContent = tour.index === tour.steps.length - 1 ? 'Finish' : 'Next';
  }

  trigger.addEventListener('click', () => {
    tour.start();
    render();
    dialog.showModal();
    next.focus();
  });
  back.addEventListener('click', () => {
    tour.back();
    render();
    if (back.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    tour.next();
    render();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    tour.close();
    trigger.focus();
  });
  link.addEventListener('click', (event) => {
    const href = tour.current?.link.href;
    dialog.close();
    if (href?.startsWith('#')) {
      event.preventDefault();
      // Wait until the dialog's close handler restores focus before focusing the demo.
      dialog.addEventListener(
        'close',
        () => {
          revealDemo?.(href.slice(1));
          const target = document.getElementById(href.slice(1));
          target?.scrollIntoView({ block: 'center' });
          target?.focus({ preventScroll: true });
        },
        { once: true },
      );
    }
  });
}
