import type { DrumPattern } from './lib/project.js';
import { drumKits } from '../drums/lib/kits.js';
import { getDrumLoop } from '../drums/lib/loops.js';
import {
  composerDrumVoices,
  composerDrumSlots,
  parseComposerDrums,
  type ComposerDrums,
} from './lib/drums.js';

/** A view over the shared project; editing never starts audio automatically. */
export function mountDrumEditor(
  container: HTMLElement,
  initial: ComposerDrums,
  onChange: () => void,
) {
  container.innerHTML = `<div class="drum-heading"><div><p class="eyebrow">THE BACKBEAT</p><h3>Build a groove.</h3></div><div class="drum-summary"><label class="drum-toggle"><input id="drums-enabled" type="checkbox" /> Enable drums</label><button id="open-drum-machine" type="button">Open drum machine</button></div></div><p id="drum-pattern-summary" class="field-help"></p><dialog class="drum-machine-dialog" aria-labelledby="drum-machine-title"><div class="drum-machine-dialog-heading"><div><p class="eyebrow">THE BACKBEAT</p><h3 id="drum-machine-title">Drum machine</h3></div><button type="button" class="primary" id="preview-drums">▶ Play drums</button><button type="button" class="stop-preview">■ Stop</button><button id="close-drum-machine" type="button">Close</button></div><p class="preview-status muted" role="status"></p><div id="pattern-fields" hidden><label>Pattern name<input maxlength="80" required /></label><button type="button" class="primary">Save pattern</button></div><div class="drum-settings"><label>Kit<select id="drum-kit"></select></label><label>Volume<input id="drum-gain" type="range" min="0" max="1" step="0.01" /></label><button id="drum-preset" type="button">Rock preset</button><button id="drum-clear" type="button">Clear hits</button></div><p class="field-help">One 4/4 bar repeats with your chords. Each button is a 32nd note; eight steps make a beat. Scroll to see the whole bar.</p><div class="drum-grid-scroll"><div id="drum-grid" class="drum-grid" role="group" aria-label="Drum pattern"></div></div></dialog>`;
  const get = <T extends HTMLElement>(selector: string): T => {
    const node = container.querySelector<T>(selector);
    if (!node) throw new Error(`Missing drum control: ${selector}`);
    return node;
  };
  const enabled = get<HTMLInputElement>('#drums-enabled');
  const kit = get<HTMLSelectElement>('#drum-kit');
  const gain = get<HTMLInputElement>('#drum-gain');
  const dialog = get<HTMLDialogElement>('.drum-machine-dialog');
  const fields = get('#pattern-fields');
  const name = get<HTMLInputElement>('#pattern-fields input');
  let draft:
    | { original: ComposerDrums; save: (pattern: DrumPattern) => void }
    | undefined;
  function editPattern(
    pattern: DrumPattern,
    save: (pattern: DrumPattern) => void,
  ) {
    draft = { original: read(), save };
    fields.hidden = false;
    name.value = pattern.name;
    fill({ ...pattern.drums, enabled: true });
    dialog.showModal();
    name.select();
  }
  function finish() {
    if (!draft) return;
    fill(draft.original);
    draft = undefined;
    fields.hidden = true;
  }
  get('#pattern-fields button').addEventListener('click', () => {
    if (!draft) return;
    if (!name.value.trim()) {
      name.focus();
      return;
    }
    const pattern = { name: name.value.trim(), drums: read() };
    const { save } = draft;
    finish();
    dialog.close();
    save(pattern);
  });
  dialog.addEventListener('close', finish);
  function changed() {
    if (!draft) onChange();
  }
  const summary = get<HTMLParagraphElement>('#drum-pattern-summary');
  get<HTMLButtonElement>('#open-drum-machine').addEventListener('click', () =>
    dialog.showModal(),
  );
  get<HTMLButtonElement>('#close-drum-machine').addEventListener('click', () =>
    dialog.close(),
  );
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  for (const item of drumKits) {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.name;
    kit.append(option);
  }
  const grid = get('#drum-grid');
  const labels = {
    kick: 'Kick',
    snare: 'Snare',
    hiHat: 'Hi-hat',
    rimshot: 'Rimshot',
  };
  const buttons = new Map<string, HTMLButtonElement>();
  grid.append(document.createElement('span'));
  for (let slot = 0; slot < composerDrumSlots; slot++) {
    const label = document.createElement('span');
    label.className = 'drum-step-label';
    label.textContent = slot % 8 === 0 ? String(slot / 8 + 1) : '·';
    label.setAttribute('aria-hidden', 'true');
    grid.append(label);
  }
  for (const voice of composerDrumVoices) {
    const label = document.createElement('span');
    label.className = 'drum-voice-label';
    label.textContent = labels[voice];
    grid.append(label);
    for (let slot = 0; slot < composerDrumSlots; slot++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `drum-hit${slot % 8 === 0 ? ' beat-start' : ''}`;
      button.dataset.voice = voice;
      button.dataset.slot = String(slot);
      button.setAttribute(
        'aria-label',
        `${labels[voice]}, beat ${Math.floor(slot / 8) + 1}, step ${(slot % 8) + 1}`,
      );
      button.addEventListener('click', () => {
        button.setAttribute(
          'aria-pressed',
          String(button.getAttribute('aria-pressed') !== 'true'),
        );
        changed();
      });
      buttons.set(`${voice}-${slot}`, button);
      grid.append(button);
    }
  }
  function fill(drums: ComposerDrums): void {
    enabled.checked = drums.enabled;
    kit.value = drums.kit;
    gain.value = String(drums.gain);
    for (const voice of composerDrumVoices)
      for (let slot = 0; slot < composerDrumSlots; slot++)
        buttons
          .get(`${voice}-${slot}`)
          ?.setAttribute(
            'aria-pressed',
            String(drums.hits[voice].includes(slot)),
          );
    container.classList.toggle('drums-disabled', !drums.enabled);
    const hitCount = Object.values(drums.hits).reduce(
      (sum, slots) => sum + slots.length,
      0,
    );
    summary.textContent = `${drums.enabled ? 'On' : 'Off'} · ${hitCount} hits · ${drums.kit}`;
  }
  function read(): ComposerDrums {
    const hits = (voice: (typeof composerDrumVoices)[number]) =>
      Array.from({ length: composerDrumSlots }, (_, slot) => slot).filter(
        (slot) =>
          buttons.get(`${voice}-${slot}`)?.getAttribute('aria-pressed') ===
          'true',
      );
    container.classList.toggle('drums-disabled', !enabled.checked);
    const result = parseComposerDrums({
      enabled: enabled.checked,
      kit: kit.value,
      gain: Number(gain.value),
      hits: {
        kick: hits('kick'),
        snare: hits('snare'),
        hiHat: hits('hiHat'),
        rimshot: hits('rimshot'),
      },
    });
    const hitCount = Object.values(result.hits).reduce(
      (sum, slots) => sum + slots.length,
      0,
    );
    summary.textContent = `${result.enabled ? 'On' : 'Off'} · ${hitCount} hits · ${result.kit}`;
    return result;
  }
  for (const control of [enabled, kit, gain])
    control.addEventListener('input', changed);
  get('#drum-preset').addEventListener('click', () => {
    fill({ ...read(), hits: getDrumLoop('rock.simple').hits });
    changed();
  });
  get('#drum-clear').addEventListener('click', () => {
    fill({ ...read(), hits: { kick: [], snare: [], hiHat: [], rimshot: [] } });
    changed();
  });
  fill(initial);
  return { read, fill, editPattern };
}
