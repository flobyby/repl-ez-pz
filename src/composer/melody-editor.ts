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
  container.innerHTML = `<div class="timeline-heading"><div><p class="eyebrow">THE MELODY</p><h3>Choose your notes.</h3></div><button id="add-melody-step" type="button">＋ Add step</button></div><p class="field-help">Steps share the whole chord phrase in proportion to their length weights. A weight of 2 lasts twice as long as 1. Choose a note and octave, or a rest. Melody notes stay fixed when you change the key. Tie identical adjacent notes to sustain without another attack.</p><p class="field-help">Piano roll: click a lane to set a step’s pitch, drag a note vertically, or drag its right edge to resize in quarter-weight increments. The bottom lane creates rests. Focus a note and use arrow keys to edit; Delete makes a rest. Length changes redistribute the whole phrase.</p><div class="piano-roll" tabindex="0" aria-label="Scrollable piano roll"></div><div id="melody-steps" class="melody-steps"></div>`;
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
