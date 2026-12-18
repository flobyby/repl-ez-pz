import { notation } from './instrument-icons.js';
import { noteLengthLabel } from './lib/chord-timing.js';
import type { Pitch } from '../voicings/lib/voicing.js';
import {
  pitchRow,
  rollLayout,
  rollPitch,
  rollPitchCount,
  resizedWeight,
} from './lib/piano-roll.js';

export function renderPianoRoll(
  host: HTMLElement,
  pitches: readonly (Pitch | null)[],
  weights: readonly number[],
  ties: readonly boolean[],
  fixed: boolean,
  selectStep: (index: number) => void,
  edit: (index: number, pitch: Pitch | null, weight: number) => void,
): void {
  host.replaceChildren();
  const layout = rollLayout(weights);
  if (!layout.length) {
    host.textContent = 'Correct the length weights to display the piano roll.';
    return;
  }
  const surface = document.createElement('div');
  surface.className = 'piano-roll-surface';
  if (fixed) {
    surface.classList.add('fixed-beats');
    surface.style.width =
      44 + weights.reduce((sum, w) => sum + w, 0) * 112 + 'px';
  }
  surface.setAttribute(
    'aria-label',
    'Piano roll: pitch vertically, phrase time horizontally',
  );
  for (let row = 0; row < rollPitchCount; row++) {
    const lane = document.createElement('div');
    const pitch = rollPitch(row);
    lane.className = `piano-roll-lane${pitch.note.includes('#') ? ' accidental' : ''}`;
    lane.textContent = `${pitch.note}${pitch.octave}`;
    lane.style.top = `${row * 20}px`;
    surface.append(lane);
  }
  const restLane = document.createElement('div');
  restLane.className = 'piano-roll-lane';
  restLane.style.top = '1200px';
  restLane.textContent = 'Rest';
  surface.append(restLane);
  layout.forEach((slot, index) => {
    const pitch = pitches[index];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `piano-roll-note${pitch ? '' : ' rest'}`;
    button.style.left = `calc(44px + (100% - 44px) * ${slot.start})`;
    button.style.width = `calc((100% - 44px) * ${slot.width})`;
    button.style.top = `${pitch ? pitchRow(pitch) * 20 : 1200}px`;
    button.textContent = `${index + 1}${ties[index] ? ' ↔' : ''}`;
    if (fixed) {
      const beats = weights[index];
      if (beats <= 0.25) button.textContent = '';
      button.prepend(
        notation(
          beats,
          !pitch,
          noteLengthLabel(beats) + (pitch ? ' note' : ' rest'),
        ),
      );
    }
    button.setAttribute(
      'aria-label',
      `Step ${index + 1}: ${pitch ? pitch.note + pitch.octave : 'rest'}, length ${weights[index]}. Arrow up/down changes pitch; left/right changes length; Delete rests.`,
    );
    button.addEventListener('focus', () => selectStep(index));
    button.addEventListener('keydown', (event) => {
      let nextPitch = pitch;
      let weight = weights[index];
      if (event.key === 'ArrowUp')
        nextPitch = rollPitch((pitch ? pitchRow(pitch) : 35) - 1);
      else if (event.key === 'ArrowDown')
        nextPitch = rollPitch((pitch ? pitchRow(pitch) : 35) + 1);
      else if (event.key === 'ArrowRight') weight = Math.min(16, weight + 0.25);
      else if (event.key === 'ArrowLeft')
        weight = Math.max(0.25, weight - 0.25);
      else if (event.key === 'Delete' || event.key === 'Backspace')
        nextPitch = null;
      else return;
      event.preventDefault();
      edit(index, nextPitch, weight);
      host
        .querySelectorAll<HTMLButtonElement>('.piano-roll-note')
        [index]?.focus({ preventScroll: true });
    });
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      selectStep(index);
      event.preventDefault();
      event.stopPropagation();
      const bounds = surface.getBoundingClientRect();
      const resizing =
        event.clientX >= button.getBoundingClientRect().right - 10;
      button.setPointerCapture(event.pointerId);
      const finish = (up: PointerEvent) => {
        button.removeEventListener('pointerup', finish);
        if (resizing)
          edit(
            index,
            pitch,
            resizedWeight(
              weights,
              index,
              (up.clientX - bounds.left - 44) / (bounds.width - 44),
              fixed,
            ),
          );
        else
          edit(
            index,
            up.clientY - bounds.top >= 1200
              ? null
              : rollPitch(Math.floor((up.clientY - bounds.top) / 20)),
            weights[index],
          );
      };
      button.addEventListener('pointerup', finish);
      button.addEventListener(
        'pointercancel',
        () => button.removeEventListener('pointerup', finish),
        { once: true },
      );
    });
    surface.append(button);
  });
  surface.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('button'))
      return;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left - 44) / (bounds.width - 44);
    if (x < 0 || x > 1) return;
    const index = layout.findIndex(
      (slot) => x >= slot.start && x < slot.start + slot.width,
    );
    if (index >= 0)
      edit(
        index,
        event.clientY - bounds.top >= 1200
          ? null
          : rollPitch(Math.floor((event.clientY - bounds.top) / 20)),
        weights[index],
      );
  });
  host.append(surface);
}
