import { chromaticNotes } from '../notes/lib/note.js';
import type { Pitch } from '../voicings/lib/voicing.js';
import { parseMelody } from './lib/tracks.js';

export function mountMelodyEditor(
  container: HTMLElement,
  initial: readonly (Pitch | null)[],
  initialWeights: readonly number[],
  onChange: () => void,
) {
  container.innerHTML = `<div class="timeline-heading"><div><p class="eyebrow">THE MELODY</p><h3>Choose your notes.</h3></div><button id="add-melody-step" type="button">＋ Add step</button></div><p class="field-help">Steps share the whole chord phrase in proportion to their length weights. A weight of 2 lasts twice as long as 1. Choose a note and octave, or a rest. Melody notes stay fixed when you change the key.</p><div id="melody-steps" class="melody-steps"></div>`;
  const rows = container.querySelector<HTMLDivElement>('#melody-steps')!;
  const add = container.querySelector<HTMLButtonElement>('#add-melody-step')!;
  let melody = initial;
  function read(): readonly (Pitch | null)[] {
    return parseMelody(
      Array.from(rows.children, (row) => {
        const note =
          row.querySelector<HTMLSelectElement>('.melody-note')!.value;
        return note === 'rest'
          ? null
          : {
              note,
              octave: Number(
                row.querySelector<HTMLSelectElement>('.melody-octave')!.value,
              ),
            };
      }),
    );
  }
  function readWeights(): number[] {
    return Array.from(
      rows.querySelectorAll<HTMLInputElement>('.melody-weight'),
      (input) => Number(input.value),
    );
  }
  function fill(
    next: readonly (Pitch | null)[],
    weights: readonly number[],
  ): void {
    melody = parseMelody(next);
    rows.replaceChildren();
    melody.forEach((pitch, index) => {
      const row = document.createElement('div');
      row.className = 'melody-step';
      const noteLabel = document.createElement('label');
      noteLabel.textContent = `Step ${index + 1}`;
      const note = document.createElement('select');
      note.className = 'melody-note';
      for (const value of ['rest', ...chromaticNotes]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value === 'rest' ? 'Rest' : value;
        note.append(option);
      }
      note.value = pitch?.note ?? 'rest';
      noteLabel.append(note);
      const octaveLabel = document.createElement('label');
      octaveLabel.textContent = `Octave ${index + 1}`;
      const octave = document.createElement('select');
      octave.className = 'melody-octave';
      for (let value = 2; value <= 6; value++) {
        const option = document.createElement('option');
        option.value = String(value);
        option.textContent = String(value);
        octave.append(option);
      }
      octave.value = String(pitch?.octave ?? 4);
      octave.disabled = pitch === null;
      octaveLabel.append(octave);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove melody step ${index + 1}`);
      remove.disabled = melody.length === 1;
      remove.addEventListener('click', () => {
        const next = [...read()];
        const weights = readWeights();
        next.splice(index, 1);
        weights.splice(index, 1);
        fill(next, weights);
        onChange();
      });
      note.addEventListener('change', () => {
        octave.disabled = note.value === 'rest';
        onChange();
      });
      octave.addEventListener('change', onChange);
      const lengthLabel = document.createElement('label');
      lengthLabel.textContent = `Length ×`;
      const length = document.createElement('input');
      length.type = 'number';
      length.min = '0.25';
      length.max = '16';
      length.step = 'any';
      length.className = 'melody-weight';
      length.value = String(weights[index]);
      length.setAttribute('aria-label', `Length weight for step ${index + 1}`);
      length.addEventListener('input', onChange);
      lengthLabel.append(length);
      row.append(noteLabel, octaveLabel, lengthLabel, remove);
      rows.append(row);
    });
    add.disabled = melody.length >= 32;
  }
  add.addEventListener('click', () => {
    const next = read();
    if (next.length >= 32) return;
    fill([...next, { note: 'C', octave: 4 }], [...readWeights(), 1]);
    onChange();
  });
  fill(initial, initialWeights);
  return { read, fill, readWeights };
}
