import { renderPianoRoll } from './piano-roll.js';
import { chromaticNotes } from '../notes/lib/note.js';
import type { Pitch } from '../voicings/lib/voicing.js';
import { parseMelody } from './lib/tracks.js';

export function mountMelodyEditor(
  container: HTMLElement,
  initial: readonly (Pitch | null)[],
  initialWeights: readonly number[],
  initialTies: readonly boolean[],
  onChange: () => void,
) {
  container.innerHTML = `<div class="timeline-heading"><div><p class="eyebrow">THE MELODY</p><h3>Choose your notes.</h3></div><div class="track-actions"><button id="open-piano-roll" type="button">Open piano roll</button><button id="add-melody-step" type="button">＋ Add step</button></div></div><p class="field-help">Choose a note and octave, or a rest. Set each step’s length and tie repeated notes to sustain.</p><div id="melody-steps" class="melody-steps"></div><dialog class="piano-roll-dialog" aria-labelledby="piano-roll-title"><div class="piano-roll-dialog-heading"><div><p class="eyebrow">MELODY EDITOR</p><h3 id="piano-roll-title">Piano roll</h3></div><button id="close-piano-roll" type="button" aria-label="Close piano roll">Close</button></div><p class="field-help">Click a lane to set a note. Drag a note vertically to change pitch or drag its right edge to change length. Use the bottom lane to create a rest. Focus a note and use the arrow keys to edit it. Delete makes a rest.</p><div class="piano-roll" tabindex="0" aria-label="Scrollable piano roll"></div></dialog>`;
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
  function readTies(): boolean[] {
    return Array.from(
      rows.querySelectorAll<HTMLInputElement>('.melody-tie input'),
      (input) => input.checked,
    );
  }
  const roll = container.querySelector<HTMLElement>('.piano-roll')!;
  const dialog =
    container.querySelector<HTMLDialogElement>('.piano-roll-dialog')!;
  container
    .querySelector<HTMLButtonElement>('#open-piano-roll')!
    .addEventListener('click', () => dialog.showModal());
  container
    .querySelector<HTMLButtonElement>('#close-piano-roll')!
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  function drawRoll(): void {
    renderPianoRoll(
      roll,
      read(),
      readWeights(),
      readTies(),
      (index, pitch, weight) => {
        const pitches = [...read()];
        const weights = readWeights();
        pitches[index] = pitch;
        weights[index] = weight;
        fill(pitches, weights, readTies());
        onChange();
      },
    );
  }
  function changed(): void {
    drawRoll();
    onChange();
  }
  function syncTies(): void {
    const pitches = read();
    Array.from(
      rows.querySelectorAll<HTMLInputElement>('.melody-tie input'),
    ).forEach((input, index) => {
      const pitch = pitches[index];
      const previous = pitches[index - 1];
      input.disabled =
        !pitch ||
        !previous ||
        pitch.note !== previous.note ||
        pitch.octave !== previous.octave;
      if (input.disabled) input.checked = false;
    });
  }
  function fill(
    next: readonly (Pitch | null)[],
    weights: readonly number[],
    ties: readonly boolean[],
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
        const ties = readTies();
        next.splice(index, 1);
        weights.splice(index, 1);
        ties.splice(index, 1);
        fill(next, weights, ties);
        changed();
      });
      note.addEventListener('change', () => {
        octave.disabled = note.value === 'rest';
        syncTies();
        changed();
      });
      octave.addEventListener('change', () => {
        syncTies();
        changed();
      });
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
      length.addEventListener('input', changed);
      lengthLabel.append(length);
      const tieLabel = document.createElement('label');
      tieLabel.className = 'melody-tie';
      const tie = document.createElement('input');
      tie.type = 'checkbox';
      tie.checked = ties[index];
      tie.setAttribute('aria-label', `Tie step ${index + 1} to previous note`);
      tie.addEventListener('change', changed);
      tieLabel.append(tie, ' Tie previous');
      row.append(noteLabel, octaveLabel, lengthLabel, remove, tieLabel);
      rows.append(row);
    });
    syncTies();
    add.disabled = melody.length >= 32;
    drawRoll();
  }
  add.addEventListener('click', () => {
    const next = read();
    if (next.length >= 32) return;
    fill(
      [...next, { note: 'C', octave: 4 }],
      [...readWeights(), 1],
      [...readTies(), false],
    );
    onChange();
  });
  fill(initial, initialWeights, initialTies);
  roll.scrollTop = 420;
  return { read, fill, readWeights, readTies };
}
