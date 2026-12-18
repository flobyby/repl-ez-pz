import {
  chordTileWidth,
  moveChordSlot,
  noteLengths,
  noteLengthLabel,
  phraseTiming,
} from './lib/chord-timing.js';
import {
  instrumentIcons,
  setIcon,
  notation,
  durationIcon,
} from './instrument-icons.js';
import { replCode } from './repl.js';
import { renderArranger, type Drag } from './arranger.js';
import {
  lane,
  defaultLanes,
  sectionEntry,
  type Clip,
  type Lane,
} from './lib/lanes.js';
import { instrumentPreview } from './lib/project.js';
import { drumPreview, defaultComposerDrums } from './lib/drums.js';
import { createPlaybackCursor } from './lib/cursor.js';
import { ProjectHistory } from './lib/history.js';
import { mountMelodyEditor } from './melody-editor.js';
import { BrowserProjectLibrary } from './lib/library.js';
import {
  bassComposerTrack,
  melodyComposerTrack,
  maxComposerTracks,
  type ComposerTrack,
} from './lib/tracks.js';
import { mountDrumEditor } from './drum-editor.js';
import {
  chordPicker,
  chordNoteNames,
  qualities,
  letters,
  accidentals,
  type ChordChoice,
} from './lib/chord-picker.js';
import {
  createProgression,
  type Degree,
} from '../progressions/lib/progression.js';
import { arrangementDurationInBeats } from '../arrangements/lib/arrangement.js';
import { exampleProject, startupProject } from './example.js';
import {
  parseProject,
  readProject,
  serializeProject,
  projectCode,
  projectArrangement,
  projectTonics,
  projectModes,
  projectInstruments,
  projectDegrees,
  composerSection,
  maxComposerSections,
  type ComposerSection,
  type PlaylistEntry,
  type ComposerProject,
} from './lib/project.js';
import type { PlaygroundPlayer } from '../playground/lib/player.js';

export function mountComposer(
  container: HTMLElement,
  player: PlaygroundPlayer,
  playSong: HTMLButtonElement,
  loopSong: HTMLButtonElement,
): () => void {
  container.innerHTML = `
    <div class="composer-heading"><div><p class="eyebrow">YOUR MUSICAL SKETCHBOOK</p><h2>Start with a few chords.</h2></div><div class="project-actions"><button id="undo" title="Undo (Ctrl/⌘ Z)">Undo</button><button id="redo" title="Redo (Ctrl/⌘ Shift Z)">Redo</button><button id="new-project">New project</button><button id="save-project">Save project</button><button id="save-copy">Save as copy</button><button id="export-project">Export JSON ↓</button><button id="export-wav">Export WAV ↓</button><label class="file-button">Import JSON ↑<input id="import-project" type="file" accept=".json,application/json" /></label></div></div>
    <div class="project-library"><label>Saved projects<select id="saved-projects"></select></label><button id="load-project">Open selected</button><button id="delete-project">Delete selected</button><span id="project-save-state" class="muted" role="status"></span></div>
    <p id="project-message" class="muted" role="status">Your project library stays in this browser. Export a JSON file to keep a portable copy.</p>
    <div class="studio-stack">
    <form id="composer-form">
      <div class="project-basics">      <label>Project name<input name="name" maxlength="80" /></label>
      <label>Song tempo · BPM<input name="bpm" type="number" min="40" max="240" step="any" /></label></div>
      <p id="project-error" class="error" role="alert"></p>
      <dialog id="section-dialog" aria-labelledby="section-heading">
        <header class="preview-bar"><h2 id="section-heading">Section</h2>
          <button id="preview-section" class="primary" type="button">▶ Play section</button>
          <button class="stop-preview" type="button">■ Stop</button>
          <button id="close-section" type="button">Close</button>
        </header>
        <p class="preview-status muted" role="status"></p><p id="section-error" class="error" role="alert"></p>
        <fieldset class="track-settings"><legend>Section settings</legend><label>Edit section<select id="active-section"></select></label><div class="track-actions"><button id="add-section" type="button">+ Add</button><button id="duplicate-section" type="button">Duplicate</button><button id="remove-section" type="button">Remove</button></div><label>Section name<input name="sectionName" maxlength="80" /></label><label>Default repeats for new placements<input name="repeat" type="number" min="1" max="16" step="1" /></label></fieldset>
        <div class="section-key">      <div class="field-pair"><label>Key<select name="tonic"></select></label><label>Scale<select name="mode"></select></label></div>
      <label>Beats per chord<input name="beatsPerChord" type="number" min="0.25" max="16" step="any" /></label></div>
              <div class="chord-heading"><h3>Chords</h3><label class="duration-toggle"><input id="individual-lengths" type="checkbox" />Individual note lengths</label><button type="button" id="degree-view" aria-pressed="false">Roman numerals</button><button type="button" id="insert-rest">+ Rest</button><button id="add-chord" type="button">+ Add chord</button></div><div id="chord-inputs"></div>
      <p class="field-help">Drag progression tiles or use their arrows to move chords and rests.</p>
        <div class="timeline-heading"><div><p class="eyebrow">CHORD PROGRESSION</p><h3 id="phrase-title"></h3></div><span id="phrase-length" class="badge"></span></div><ol id="chord-timeline" class="chord-timeline"></ol>
              <details class="editor-group"><summary>Instruments <span>Sound and rhythm</span></summary><fieldset class="track-settings"><legend>One part of this section</legend><button type="button" id="preview-instrument">▶ Play instrument</button><label>Edit instrument<select id="active-track"></select></label><div class="track-actions"><button id="add-track" type="button">+ Add bass</button><button id="add-melody-track" type="button">+ Add melody</button><button id="duplicate-track" type="button">Duplicate</button><button id="remove-track" type="button">Remove</button></div>
      <label>Part name<input name="trackName" maxlength="80" /></label>
      <div class="field-pair"><label>Instrument<select name="instrument"></select></label><label>Root octave<input name="octave" type="number" min="2" max="5" step="1" /></label></div>
      <div class="field-pair"><label>Voicing<select name="voicing"><option value="smooth">Smooth voice leading</option><option value="root">Root position</option><option value="bass">Bass · chord roots</option><option value="melody">Melody · own notes</option></select></label><label>Spacing<select name="spacing"><option value="closed">Closed</option><option value="drop2">Open · drop-2</option></select></label></div>
      <div class="field-pair"><label>Volume<input name="gain" type="number" min="0" max="1" step="any" /></label><label class="track-mute"><input name="muted" type="checkbox" /> Mute track</label></div><p class="field-help">Tracks share the progression and timing. Bass voicing plays chord roots.</p><div id="pitched-rhythm-controls"><div class="rhythm-heading"><label>Steps per chord<select id="rhythm-size"></select></label><div class="track-actions"><button id="rhythm-hold" type="button">Sustain</button><button id="rhythm-pulse" type="button">Four pulses</button><button id="rhythm-offbeat" type="button">Offbeats</button></div></div><div id="track-rhythm" class="track-rhythm" role="group" aria-label="Pitched track rhythm"></div><p class="field-help">Each chord is divided equally. Active steps retrigger the notes; empty steps are rests. The rhythm repeats for every chord.</p></div></fieldset></details>
              <section id="melody-editor" class="melody-editor" aria-label="Melody editor" hidden></section>
      </dialog>
    </form>
    <div id="drum-editor"></div>
    <details class="studio-fold sections-fold" open><summary>Sections</summary>
      <div class="fold-body"><button type="button" id="new-section">+ New section</button>
            <p class="field-help">Click a section to edit its chords and instruments. Press + to add it to the arrangement.</p>
      <ul id="section-library" class="section-timeline" aria-label="Available sections"></ul></div></details>
    <details class="studio-fold drums-fold"><summary>Drum patterns</summary>
      <div class="fold-body groove-library"><button type="button" id="new-pattern">+ New pattern</button>
            <div id="grooves"></div>
      <label>Pair new placements with a pattern<select id="next-groove"></select></label>
      <p class="field-help">Choose a groove, then add a section to place both together. Drag a pattern onto a playlist column to replace its drums.</p></div></details>
    <details class="studio-fold playlist-fold" open><summary>Arrangement</summary>
      <div class="fold-body"><p id="song-length" class="muted"></p><p class="field-help">Click a track name to rename it. Columns play left to right. Stack rows to play together. Section plays all its instruments, Instrument plays one part, and Drums plays a beat. Short clips loop to fill the longest part. M mutes a row and S solos it.</p>
      <div id="section-timeline" tabindex="0" aria-label="Arrangement tracks"></div>
      <button id="preview-project" class="primary" type="submit" form="composer-form">▶ Play whole song</button></div></details>
      <button id="toggle-code" class="code-disclosure" type="button" aria-expanded="false" aria-controls="project-code-area">Show code and JSON <span>⌄</span></button><div id="project-code-area" hidden>
      <div class="code-tabs" role="group" aria-label="Project code view"><button id="show-repl" aria-pressed="true">Strudel REPL</button><button id="show-typescript" aria-pressed="false">TypeScript</button><button id="show-json" aria-pressed="false">Edit project JSON</button></div>
      <div id="repl-panel"><div class="code-toolbar"><span>Paste into <a href="https://strudel.cc/" target="_blank" rel="noopener">strudel.cc ↗</a> and press Play</span><button id="copy-repl">Copy Strudel code</button></div><pre tabindex="0" aria-label="Strudel REPL code"><code id="repl-code"></code></pre></div>
      <div id="typescript-panel" hidden><div class="code-toolbar"><span>Save as composition.ts in the repository root</span><button id="copy-project-code">Copy TypeScript</button></div><pre tabindex="0" aria-label="Generated TypeScript"><code id="project-code"></code></pre></div>
      <div id="json-panel" hidden><p class="muted">Tweak the project definition, then apply it to update the controls and preview. TypeScript is generated from this project.</p><p><a href="./skills/repl-ez-pz-song/SKILL.md" download="SKILL.md">Download song-writing skill for AI agents ↓</a></p><label for="project-json">Project JSON</label><textarea id="project-json" class="json-editor" spellcheck="false"></textarea><div class="json-actions"><button id="apply-json" class="primary">Apply JSON</button><button id="reset-json">Reset to controls</button></div></div>
      </div><p class="field-help">4/4 song · Turn Loop off to finish after the current pass. Changes are heard on the next Play. A short rest completes the last bar when needed.</p>
    </div>`;
  const get = <T extends HTMLElement>(selector: string): T => {
    const node = container.querySelector<T>(selector);
    if (!node) throw new Error(`Missing composer control: ${selector}`);
    return node;
  };
  const form = get<HTMLFormElement>('#composer-form');
  const sectionDialog = get<HTMLDialogElement>('#section-dialog');
  get('#close-section').onclick = () => sectionDialog.close();
  const field = (name: string) =>
    get<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
  const message = get<HTMLParagraphElement>('#project-message');
  const error = get<HTMLParagraphElement>('#project-error');
  const code = get<HTMLElement>('#project-code');
  const json = get<HTMLTextAreaElement>('#project-json');
  const preview = get<HTMLButtonElement>('#preview-project');
  const chords = get<HTMLDivElement>('#chord-inputs');
  let project: ComposerProject = startupProject;
  const library = new BrowserProjectLibrary({
    getItem: (key) => localStorage.getItem(key),
    setItem: (key, value) => localStorage.setItem(key, value),
  });
  let savedId: string | undefined;
  let savedSnapshot = serializeProject(project);
  const savedSelect = get<HTMLSelectElement>('#saved-projects');
  let activeSection = 0;
  const part = () => project.sections[activeSection];
  const sectionSelect = get<HTMLSelectElement>('#active-section');
  let activeTrack = 0;
  const snapshot = () => ({
    project,
    section: activeSection,
    track: activeTrack,
  });
  let history = new ProjectHistory(snapshot());
  const undo = get<HTMLButtonElement>('#undo');
  const redo = get<HTMLButtonElement>('#redo');
  function restore(direction: 'undo' | 'redo'): void {
    if (direction === 'undo' ? undo.disabled : redo.disabled) return;
    const next = history.move(direction);
    project = next.project;
    activeSection = next.section;
    fillControls(next.track);
    setMessage(direction === 'undo' ? 'Edit undone.' : 'Edit redone.');
  }
  undo.addEventListener('click', () => restore('undo'));
  redo.addEventListener('click', () => restore('redo'));
  document.addEventListener('keydown', (event) => {
    if (
      container.hidden ||
      drumDialog.open ||
      container.querySelector('.rename-track[open]') ||
      event.defaultPrevented ||
      event.altKey ||
      !(event.ctrlKey || event.metaKey)
    )
      return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.matches('textarea, input:not([type=checkbox])'))
    )
      return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    restore(key === 'y' || event.shiftKey ? 'redo' : 'undo');
  });
  form.addEventListener('focusout', () => history.endGroup());
  let rhythm: readonly boolean[] = [true];
  const rhythmSize = get<HTMLSelectElement>('#rhythm-size');
  for (let size = 1; size <= 16; size++) {
    const option = document.createElement('option');
    option.value = String(size);
    option.textContent = String(size);
    rhythmSize.append(option);
  }
  const trackSelect = get<HTMLSelectElement>('#active-track');
  let valid = true;
  let jsonDirty = false;
  const drumEditor = mountDrumEditor(get('#drum-editor'));
  const drumDialog = get<HTMLDialogElement>('.drum-machine-dialog');
  for (const [dialog, id] of [
    [sectionDialog, 'composer-section'],
    [drumDialog, 'composer-drums'],
  ] as const) {
    dialog.addEventListener('close', () => {
      if (player.state.id === id && player.state.phase === 'playing')
        void player.stop();
    });
  }
  for (const button of container.querySelectorAll<HTMLButtonElement>(
    '.stop-preview',
  ))
    button.onclick = () => void player.stop();
  get('#preview-drums').onclick = () => {
    const drums = drumEditor.read();
    const bpm = project.bpm;
    void player.play('composer-drums', {
      title: 'Drum pattern',
      description: 'One bar of drums',
      async play(context) {
        const { playArrangement } = await import('../arrangements/strudel.js');
        await playArrangement(drumPreview(drums, bpm), undefined, {
          signal: context?.signal,
        });
      },
    });
  };
  const melodyEditor = mountMelodyEditor(
    get('#melody-editor'),
    part().tracks[0].melody,
    part().tracks[0].melodyWeights,
    part().tracks[0].melodyTies,
    update,
  );
  const labels: Record<string, string> = {
    piano: 'Piano',
    guitar: 'Guitar',
    bass: 'Bass',
    major: 'Major',
    minor: 'Natural minor',
    harmonicMinor: 'Harmonic minor',
    melodicMinor: 'Melodic minor · ascending',
  };
  for (const [name, values] of [
    ['tonic', projectTonics],
    ['mode', projectModes],
    ['instrument', projectInstruments],
  ] as const) {
    for (const value of values) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = labels[value] ?? value;
      field(name).append(option);
    }
  }
  function setMessage(text: string): void {
    message.textContent = text;
  }
  function report(cause: unknown): void {
    setMessage(
      cause instanceof Error
        ? cause.message
        : 'This action could not be completed.',
    );
  }
  let roman = false;
  let degrees: (Degree | null)[] = [];
  let lengths: number[] | undefined;
  const individual = get<HTMLInputElement>('#individual-lengths');
  const sharedLength = get<HTMLInputElement>('[name="beatsPerChord"]');
  individual.addEventListener('input', () => {
    if (individual.checked) {
      if (!sharedLength.validity.valid || !sharedLength.value)
        sharedLength.value = String(part().beatsPerChord);
      lengths ??= degrees.map(() => Number(sharedLength.value));
    }
    renderChords(degrees);
  });
  const degreeView = get<HTMLButtonElement>('#degree-view');
  degreeView.addEventListener('click', () => {
    roman = !roman;
    degreeView.setAttribute('aria-pressed', String(roman));
    renderChords(degrees);
  });
  function renderChords(values: readonly (Degree | null)[]): void {
    degrees = [...values];
    get<HTMLButtonElement>('#insert-rest').disabled = degrees.length >= 16;
    sharedLength.disabled = individual.checked;
    chords.classList.toggle('individual-lengths', individual.checked);
    const picker = chordPicker(part().tonic, part().mode);
    chords.replaceChildren();
    degrees.forEach((degree, index) => {
      const row = document.createElement('div');
      row.className = 'chord-row';
      const number = document.createElement('strong');
      number.textContent = String(index + 1);
      row.append(number);
      function control<T extends string>(
        name: string,
        selected: T,
        options: readonly T[],
        label: (value: T) => string,
        change: (value: T) => void,
      ) {
        const select = document.createElement('select');
        select.setAttribute(
          'aria-label',
          `${degree === null ? 'Rest' : 'Chord'} ${index + 1} ${name}`,
        );
        for (const value of options)
          select.add(new Option(label(value), value));
        if (name === 'degree') select.className = 'chord-degree';
        if (name === 'type') {
          for (const option of select.options) {
            const full = qualities[option.value as ChordChoice['quality']][0];
            option.title = full;
            option.setAttribute('aria-label', full);
          }
          select.className = 'chord-type';
        }
        select.value = selected;
        if (name === 'duration') {
          const syncIcon = () =>
            setIcon(
              select,
              durationIcon(Number(select.value), degree === null),
            );
          syncIcon();
          select.addEventListener('input', syncIcon);
        }
        select.addEventListener('input', () => change(select.value as T));
        row.append(select);
      }
      if (degree === null) {
        const label = document.createElement('span');
        label.className = 'rest-label';
        label.textContent = 'Rest';
        row.append(label);
      } else if (roman) {
        control(
          'degree',
          degree,
          projectDegrees,
          (v) => v,
          (v) => {
            degrees[index] = v;
          },
        );
      } else {
        const choice = picker.choice(degree);
        function setChoice(change: Partial<ChordChoice>) {
          Object.assign(choice, change);
          degrees[index] = picker.degree(choice);
        }
        control(
          'root',
          choice.letter,
          letters,
          (v) => v,
          (letter) => setChoice({ letter }),
        );
        control(
          'accidental',
          choice.accidental,
          Object.keys(accidentals) as ChordChoice['accidental'][],
          (v) => accidentals[v],
          (accidental) => setChoice({ accidental }),
        );
        control(
          'type',
          choice.quality,
          Object.keys(qualities) as ChordChoice['quality'][],
          (v) => qualities[v][1] || 'maj',
          (quality) => setChoice({ quality }),
        );
      }
      if (individual.checked && lengths) {
        const value = lengths[index];
        const options = Array.from(noteLengths.keys());
        if (!noteLengths.has(value)) options.push(value);
        control(
          'duration',
          String(value),
          options.map(String),
          (v) => noteLengthLabel(Number(v)),
          (v) => {
            if (lengths) lengths[index] = Number(v);
          },
        );
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute(
        'aria-label',
        `Remove ${degree === null ? 'rest' : 'chord'} ${index + 1}`,
      );
      remove.disabled = degrees.length === 1;
      remove.addEventListener('click', () => {
        const values = [...degrees];
        values.splice(index, 1);
        lengths?.splice(index, 1);
        renderChords(values);
        update();
      });
      row.append(remove);
      chords.append(row);
    });
  }
  function syncPlayback(): void {
    get('#section-error').textContent = error.textContent;
    const { phase, id } = player.state;
    const playing = phase === 'playing';
    get<HTMLButtonElement>('#preview-instrument').disabled =
      !valid || player.busy;
    get<HTMLButtonElement>('#preview-drums').disabled = player.busy;
    for (const button of container.querySelectorAll<HTMLButtonElement>(
      '.stop-preview',
    ))
      button.disabled = !playing;
    for (const status of container.querySelectorAll<HTMLElement>(
      '.preview-status',
    ))
      status.textContent =
        phase === 'error'
          ? (player.state.error ?? 'Playback failed.')
          : player.busy
            ? 'Please wait…'
            : playing
              ? 'Playing ' +
                player.state.title +
                ' · Press Play again to hear edits.'
              : '';
    if (
      playing &&
      ((id === 'composer-section' && !sectionDialog.open) ||
        (id === 'composer-drums' && !drumDialog.open))
    ) {
      void player.stop();
      return;
    }
    undo.disabled = !valid || !history.canUndo;
    redo.disabled = !valid || !history.canRedo;
    preview.disabled = !valid || player.busy || !project.playlist.length;
    playSong.disabled = preview.disabled;
    playSong.textContent =
      player.state.phase === 'playing' && player.state.id === 'composer-project'
        ? '↻ Restart song'
        : '▶ Play song';
    playSong.title = !valid
      ? 'Correct the project settings first'
      : !project.playlist.length
        ? 'Add a section to the playlist first'
        : 'Play the whole song';
    get<HTMLButtonElement>('#copy-repl').disabled = get<HTMLButtonElement>(
      '#export-wav',
    ).disabled = !valid || !project.playlist.length;
    renderSaveState();
    get<HTMLButtonElement>('#preview-section').disabled = !valid || player.busy;
    for (const selector of [
      '#save-project',
      '#save-copy',
      '#export-project',
      '#copy-project-code',
    ])
      get<HTMLButtonElement>(selector).disabled = !valid;
  }
  function focusSlot(index: number, direction = -1) {
    const tile = get('#chord-timeline').children[index];
    const action = tile?.querySelectorAll('button')[direction < 0 ? 0 : 1];
    const target = action?.disabled
      ? tile.querySelector<HTMLButtonElement>('button:enabled')
      : action;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function moveSlot(from: number, to: number) {
    if (from === to || !valid) return;
    const moved = moveChordSlot(degrees, lengths, from, to);
    lengths = moved.lengths;
    renderChords(moved.degrees);
    if (update()) focusSlot(to, to - from);
  }
  function render(): void {
    const focused = document.activeElement;
    history.record(
      snapshot(),
      focused instanceof HTMLInputElement &&
        form.contains(focused) &&
        ['text', 'number'].includes(focused.type),
    );
    code.textContent = projectCode(project);
    get('#repl-code').textContent = replCode(project);
    if (!jsonDirty) json.value = serializeProject(project);
    get('#phrase-title').textContent = part().name;
    const timing = phraseTiming(part());
    get('#phrase-length').textContent =
      `${timing.bars} ${timing.bars === 1 ? 'bar' : 'bars'} · ${project.bpm} BPM`;
    const timeline = get<HTMLOListElement>('#chord-timeline');
    timeline.replaceChildren();
    const picker = chordPicker(part().tonic, part().mode);
    let dragging: number | undefined;
    part().degrees.forEach((value, index) => {
      const item = document.createElement('li');
      const degree = document.createElement('strong');
      const pitches = document.createElement('span');
      if (value === null) {
        item.className = 'rest';
        degree.textContent = 'Rest';
      } else {
        const [chord] = createProgression(part().tonic, [value], {
          mode: part().mode,
        });
        const { letter, accidental, quality } = picker.choice(value);
        degree.textContent =
          letter +
          (accidental ? accidentals[accidental] : '') +
          qualities[quality][1];
        pitches.textContent = chordNoteNames(letter, chord.notes).join(' · ');
      }
      const duration = document.createElement('small');
      const beats = timing.lengths[index];
      item.style.width = `${chordTileWidth(beats)}px`;
      const label = individual.checked
        ? noteLengthLabel(beats)
        : `${beats} ${beats === 1 ? 'beat' : 'beats'}`;
      if (value !== null) duration.append(value + ' ');
      duration.append(notation(beats, value === null, label));
      item.append(degree, pitches, duration);
      const controls = document.createElement('div');
      controls.className = 'slot-actions';
      for (const delta of [-1, 1]) {
        const move = document.createElement('button');
        move.type = 'button';
        move.textContent = delta < 0 ? '←' : '→';
        move.title = `Move ${value === null ? 'rest' : 'chord'} ${index + 1} ${delta < 0 ? 'earlier' : 'later'}`;
        move.setAttribute('aria-label', move.title);
        move.disabled = index + delta < 0 || index + delta >= degrees.length;
        move.onclick = () => moveSlot(index, index + delta);
        controls.append(move);
      }
      item.append(controls);
      item.draggable = true;
      item.ondragstart = (event) => {
        dragging = index;
        event.dataTransfer?.setData('text/plain', degree.textContent ?? '');
      };
      item.ondragend = () => {
        dragging = undefined;
      };
      item.ondragover = (event) => {
        if (dragging === undefined || dragging === index) return;
        event.preventDefault();
        item.classList.add('receiving');
      };
      item.ondragleave = () => item.classList.remove('receiving');
      item.ondrop = (event) => {
        event.preventDefault();
        item.classList.remove('receiving');
        if (dragging !== undefined) moveSlot(dragging, index);
      };
      timeline.append(item);
    });
    const { rest } = timing;
    if (rest > 0) {
      const item = document.createElement('li');
      item.className = 'rest';
      item.style.width = `${chordTileWidth(rest)}px`;
      item.append('Rest ', notation(rest, true, `${rest} beat rest`));
      timeline.append(item);
    }
    get<HTMLButtonElement>('#add-chord').disabled = degrees.length >= 16;
    renderSections();
    renderTracks();
    syncPlayback();
  }
  function fillPart(track = 0): void {
    activeTrack = track;
    field('sectionName').value = part().name;
    for (const name of ['tonic', 'mode', 'beatsPerChord', 'repeat'] as const)
      field(name).value = String(part()[name]);
    const timing = part().chordTiming;
    lengths = timing ? [...timing.beats] : undefined;
    individual.checked = timing?.enabled ?? false;
    fillTrack();
    renderChords(part().degrees);
  }
  function fill(next: ComposerProject, resetHistory = true): void {
    project = next;
    nextGroove.selectedIndex = 0;
    activeSection = 0;
    activeTrack = 0;
    jsonDirty = false;
    if (resetHistory) history = new ProjectHistory(snapshot());
    fillControls(0);
  }
  function fillControls(track: number): void {
    valid = true;
    error.textContent = '';
    field('name').value = project.name;
    field('bpm').value = String(project.bpm);
    fillPart(track);
    render();
  }
  const timeline = get('#section-timeline');
  const palette = get('#section-library');
  const nextGroove = get<HTMLSelectElement>('#next-groove');
  function options(select: HTMLSelectElement, value: string) {
    select.replaceChildren(new Option('No drums', 'off'));
    project.drumPatterns.forEach(({ name }, i) =>
      select.add(new Option(name, String(i))),
    );
    select.value = value;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }
  function editGroove(index?: number) {
    if (!valid) return;
    const patterns = [...project.drumPatterns];
    const initial =
      index === undefined
        ? {
            name: 'Groove ' + (patterns.length + 1),
            drums: { ...defaultComposerDrums(), enabled: true },
          }
        : patterns[index];
    drumEditor.editPattern(initial, (pattern) => {
      const id = index ?? patterns.length;
      patterns[id] = pattern;
      project = parseProject({ ...project, drumPatterns: patterns });
      render();
      if (index === undefined) nextGroove.value = String(id);
    });
  }
  get('#new-pattern').addEventListener('click', () => editGroove());
  function renderGrooves() {
    options(nextGroove, nextGroove.value);
    const grooves = get('#grooves');
    grooves.replaceChildren();
    project.drumPatterns.forEach(({ name }, index) => {
      const edit = document.createElement('button');
      edit.textContent = name;
      setIcon(edit, instrumentIcons.drums);
      edit.title = 'Edit pattern or drag to playlist';
      edit.draggable = true;
      edit.onclick = () => editGroove(index);
      edit.ondragstart = (event) => {
        drag = { source: 'drums', index };
        event.dataTransfer?.setData('text/plain', name);
      };
      edit.ondragend = () => {
        drag = undefined;
        timeline.classList.remove('receiving');
      };
      const remove = document.createElement('button');
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Delete ' + name);
      remove.disabled = project.playlist.some((entry) =>
        entry.clips.some((c) => c && 'pattern' in c && c.pattern === index),
      );
      remove.title = remove.disabled
        ? 'Remove this pattern from the playlist first'
        : 'Delete pattern';
      remove.onclick = () => {
        if (!valid) return;
        const drumPatterns = project.drumPatterns.filter((_, i) => i !== index);
        const playlist = mapClips((c) =>
          'pattern' in c && c.pattern > index
            ? { ...c, pattern: c.pattern - 1 }
            : c,
        );
        project = parseProject({ ...project, drumPatterns, playlist });
        nextGroove.selectedIndex = 0;
        render();
      };
      const chip = document.createElement('span');
      chip.append(edit, remove);
      grooves.append(chip);
    });
  }
  let drag: Drag | undefined;
  function mapClips(transform: (clip: Clip) => Clip) {
    return project.playlist.map((entry) => ({
      ...entry,
      clips: entry.clips.map((c) => c && transform(c)),
    }));
  }
  function changeArrangement(
    lanes: readonly Lane[],
    playlist: readonly PlaylistEntry[],
  ) {
    if (!valid) return;
    history.endGroup();
    project = parseProject({ ...project, lanes, playlist });
    render();
    history.endGroup();
  }
  function append(section: number, position: number) {
    const lanes = [...project.lanes];
    const playlist = project.playlist.map((e) => ({
      ...e,
      clips: [...e.clips],
    }));
    const clips: (Clip | null)[] = lanes.map(() => null);
    const put = (clip: Clip) => {
      let row = lanes.findIndex((l) => l.kind === clip.kind);
      if (row < 0) {
        row = lanes.push(lane(clip.kind)) - 1;
        playlist.forEach((e) => e.clips.push(null));
      }
      clips[row] = clip;
    };
    put({ kind: 'section', section });
    if (nextGroove.value !== 'off')
      put({ kind: 'drums', pattern: Number(nextGroove.value) });
    playlist.splice(position, 0, {
      repeat: project.sections[section].repeat,
      clips,
    });
    changeArrangement(lanes, playlist);
    if (position === playlist.length - 1)
      timeline.scrollLeft = timeline.scrollWidth;
  }
  function editClip(clip: Clip) {
    if ('pattern' in clip) {
      editGroove(clip.pattern);
      return;
    }
    selectSection(clip.section);
    sectionDialog.showModal();
    if (clip.kind === 'instrument') {
      activeTrack = clip.track;
      fillTrack();
      render();
      get<HTMLDetailsElement>('.editor-group').open = true;
      trackSelect.focus();
    }
  }
  function renderSections(): void {
    renderGrooves();
    sectionSelect.replaceChildren();
    palette.replaceChildren();
    project.sections.forEach((section, index) => {
      sectionSelect.add(new Option(section.name, String(index)));
      const item = document.createElement('li');
      const title = document.createElement('button');
      title.className = 'section-title';
      title.textContent = `${section.name} · ${composerSection(section).bars} bars`;
      title.setAttribute('aria-pressed', String(index === activeSection));
      title.style.setProperty(
        '--section-color',
        `hsl(${(index * 137 + 150) % 360} 70% 88%)`,
      );
      title.onclick = () => editClip({ kind: 'section', section: index });
      title.draggable = true;
      title.ondragstart = (e) => {
        drag = { source: 'library', index };
        e.dataTransfer?.setData('text/plain', section.name);
      };
      title.ondragend = () => {
        drag = undefined;
      };
      const add = document.createElement('button');
      add.textContent = '+';
      add.setAttribute('aria-label', 'Append ' + section.name);
      add.onclick = () => append(index, project.playlist.length);
      item.append(title, add);
      palette.append(item);
    });
    renderArranger(timeline, project, {
      change: changeArrangement,
      edit: editClip,
      append,
      drag: () => drag,
      start: (value) => {
        drag = value;
      },
      preview: playInstrument,
    });
    sectionSelect.value = String(activeSection);
    get('#song-length').textContent = project.playlist.length
      ? `${arrangementDurationInBeats(projectArrangement(project)) / 4} bars total · ${project.bpm} BPM`
      : 'Drop a section here to start your song.';
    for (const selector of [
      '#new-section',
      '#add-section',
      '#duplicate-section',
    ])
      get<HTMLButtonElement>(selector).disabled =
        project.sections.length >= maxComposerSections;
    const remove = get<HTMLButtonElement>('#remove-section');
    const used = project.playlist.some((entry) =>
      entry.clips.some(
        (c) => c && 'section' in c && c.section === activeSection,
      ),
    );
    remove.disabled = project.sections.length === 1 || used;
    remove.title = used
      ? 'Remove this section from the playlist first'
      : 'Remove from library';
  }
  get('#new-section').addEventListener('click', () => {
    sectionDialog.showModal();
    get('#add-section').click();
    if (valid) field('sectionName').focus();
  });
  function selectSection(index: number): void {
    if (!update()) {
      sectionSelect.value = String(activeSection);
      return;
    }
    activeSection = index;
    fillPart();
    render();
  }
  sectionSelect.addEventListener('change', () =>
    selectSection(Number(sectionSelect.value)),
  );
  function changeSections(
    sections: readonly ComposerSection[],
    nextActive: number,
  ): void {
    const playlist =
      sections.length < project.sections.length
        ? mapClips((c) =>
            'section' in c && c.section > activeSection
              ? { ...c, section: c.section - 1 }
              : c,
          )
        : project.playlist;
    project = parseProject({ ...project, sections, playlist });
    activeSection = nextActive;
    fillPart();
    render();
  }
  get('#add-section').addEventListener('click', () => {
    if (!update() || project.sections.length >= maxComposerSections) return;
    changeSections(
      [
        ...project.sections,
        {
          ...part(),
          name: `Section ${project.sections.length + 1}`,
          repeat: 1,
          degrees: ['I'],
          chordTiming: part().chordTiming?.enabled
            ? { enabled: true, beats: [part().beatsPerChord] }
            : undefined,
        },
      ],
      project.sections.length,
    );
  });
  get('#duplicate-section').addEventListener('click', () => {
    if (!update() || project.sections.length >= maxComposerSections) return;
    changeSections(
      [
        ...project.sections,
        { ...part(), name: `${part().name.slice(0, 73)} (copy)` },
      ],
      project.sections.length,
    );
  });
  get('#remove-section').addEventListener('click', () => {
    if (!update() || project.sections.length === 1) return;
    changeSections(
      project.sections.filter((_, index) => index !== activeSection),
      Math.min(activeSection, project.sections.length - 2),
    );
  });
  function renderTracks(): void {
    trackSelect.replaceChildren();
    part().tracks.forEach((track, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = `${index + 1}. ${track.name}${track.muted ? ' · muted' : ''}`;
      trackSelect.append(option);
    });
    trackSelect.value = String(activeTrack);
    const icon = instrumentIcons[part().tracks[activeTrack].instrument];
    setIcon(trackSelect, icon);
    setIcon(field('instrument'), icon);
    get<HTMLButtonElement>('#add-track').disabled =
      part().tracks.length >= maxComposerTracks;
    get<HTMLButtonElement>('#add-melody-track').disabled =
      part().tracks.length >= maxComposerTracks;
    get<HTMLButtonElement>('#duplicate-track').disabled =
      part().tracks.length >= maxComposerTracks;
    const used = project.playlist.some((e) =>
      e.clips.some(
        (c) =>
          c?.kind === 'instrument' &&
          c.section === activeSection &&
          c.track === activeTrack,
      ),
    );
    const remove = get<HTMLButtonElement>('#remove-track');
    remove.disabled = used || part().tracks.length === 1;
    remove.title = used
      ? 'Clear this instrument from the arrangement first'
      : 'Remove instrument';
    const isMelody = field('voicing').value === 'melody';
    field('spacing').disabled = isMelody || field('voicing').value === 'bass';
    field('octave').disabled = isMelody;
    get('#pitched-rhythm-controls').hidden = isMelody;
    get('#melody-editor').hidden = !isMelody;
  }
  function fillTrack(): void {
    const track = part().tracks[activeTrack];
    melodyEditor.fill(
      track.melody,
      track.melodyWeights,
      track.melodyTies,
      track.melodyTiming === 'beats',
    );
    rhythm = [...track.rhythm];
    renderRhythm();
    field('trackName').value = track.name;
    for (const name of [
      'instrument',
      'spacing',
      'octave',
      'voicing',
      'gain',
    ] as const)
      field(name).value = String(track[name]);
    get<HTMLInputElement>('[name="muted"]').checked = track.muted;
  }
  function renderRhythm(): void {
    rhythmSize.value = String(rhythm.length);
    const grid = get('#track-rhythm');
    grid.replaceChildren();
    rhythm.forEach((hit, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(index + 1);
      button.setAttribute('aria-label', `Rhythm step ${index + 1}`);
      button.setAttribute('aria-pressed', String(hit));
      button.addEventListener('click', () => {
        rhythm = rhythm.map((value, slot) => (slot === index ? !value : value));
        button.setAttribute('aria-pressed', String(rhythm[index]));
        update();
      });
      grid.append(button);
    });
  }
  function changeRhythm(next: readonly boolean[]): void {
    rhythm = [...next];
    renderRhythm();
    update();
  }
  rhythmSize.addEventListener('change', () =>
    changeRhythm(Array<boolean>(Number(rhythmSize.value)).fill(true)),
  );
  for (const [selector, steps] of [
    ['#rhythm-hold', [true]],
    ['#rhythm-pulse', [true, true, true, true]],
    ['#rhythm-offbeat', [false, true, false, true]],
  ] as const)
    get(selector).addEventListener('click', () => changeRhythm(steps));
  function changeTracks(
    tracks: readonly ComposerTrack[],
    nextActive: number,
  ): void {
    project = parseProject({
      ...project,
      playlist:
        tracks.length < part().tracks.length
          ? mapClips((c) =>
              c.kind === 'instrument' &&
              c.section === activeSection &&
              c.track > activeTrack
                ? { ...c, track: c.track - 1 }
                : c,
            )
          : project.playlist,
      sections: project.sections.map((section, index) =>
        index === activeSection ? { ...section, tracks } : section,
      ),
    });
    activeTrack = nextActive;
    fillTrack();
    render();
  }
  trackSelect.addEventListener('change', () => {
    const nextActive = Number(trackSelect.value);
    if (!update()) {
      trackSelect.value = String(activeTrack);
      return;
    }
    activeTrack = nextActive;
    history.record(snapshot());
    fillTrack();
    renderTracks();
  });
  get('#add-track').addEventListener('click', () => {
    if (!update() || part().tracks.length >= maxComposerTracks) return;
    changeTracks([...part().tracks, bassComposerTrack()], part().tracks.length);
  });
  get('#add-melody-track').addEventListener('click', () => {
    if (!update() || part().tracks.length >= maxComposerTracks) return;
    changeTracks(
      [...part().tracks, melodyComposerTrack()],
      part().tracks.length,
    );
  });
  get('#duplicate-track').addEventListener('click', () => {
    if (!update() || part().tracks.length >= maxComposerTracks) return;
    const track = part().tracks[activeTrack];
    changeTracks(
      [
        ...part().tracks,
        { ...track, name: `${track.name.slice(0, 73)} (copy)` },
      ],
      part().tracks.length,
    );
  });
  get('#remove-track').addEventListener('click', () => {
    if (!update() || part().tracks.length === 1) return;
    changeTracks(
      part().tracks.filter((_, index) => index !== activeTrack),
      Math.min(activeTrack, part().tracks.length - 2),
    );
  });
  function update(): boolean {
    try {
      project = parseProject({
        ...project,
        name: field('name').value,
        bpm: Number(field('bpm').value),
        sections: project.sections.map((section, index) =>
          index === activeSection
            ? {
                name: field('sectionName').value,
                repeat: Number(field('repeat').value),
                tracks: part().tracks.map((track, index) =>
                  index === activeTrack
                    ? {
                        name: field('trackName').value,
                        rhythm,
                        melody: melodyEditor.read(),
                        melodyTiming: melodyEditor.fixed()
                          ? 'beats'
                          : undefined,
                        melodyWeights: melodyEditor.readWeights(),
                        melodyTies: melodyEditor.readTies(),
                        instrument: field('instrument').value,
                        spacing: field('spacing').value,
                        octave: Number(field('octave').value),
                        voicing: field('voicing').value,
                        gain: Number(field('gain').value),
                        muted: get<HTMLInputElement>('[name="muted"]').checked,
                      }
                    : track,
                ),
                tonic: field('tonic').value,
                mode: field('mode').value,
                degrees,
                chordTiming: lengths
                  ? { enabled: individual.checked, beats: lengths }
                  : undefined,
                beatsPerChord: Number(field('beatsPerChord').value),
              }
            : section,
        ),
      });
      valid = true;
      error.textContent = '';
      render();
      return true;
    } catch (cause) {
      valid = false;
      error.textContent =
        cause instanceof Error ? cause.message : 'Check your settings.';
      get('#repl-code').textContent = code.textContent =
        'Correct the settings to generate code.';
      syncPlayback();
      return false;
    }
  }
  form.addEventListener('input', (event) => {
    if (
      !(
        event.target instanceof Element &&
        event.target.closest('#melody-editor')
      ) &&
      event.target !== trackSelect &&
      event.target !== sectionSelect &&
      event.target !== rhythmSize
    ) {
      if (
        update() &&
        (event.target === field('tonic') || event.target === field('mode'))
      )
        renderChords(part().degrees);
    }
  });
  function appendSlot(value: Degree | null) {
    if (degrees.length >= 16) return;
    lengths?.push(part().beatsPerChord);
    renderChords([...degrees, value]);
    if (update() && value === null) focusSlot(degrees.length - 1);
  }
  get('#add-chord').addEventListener('click', () => appendSlot('I'));
  get('#insert-rest').addEventListener('click', () => appendSlot(null));
  function playInstrument(section: number, track: number) {
    if (!valid || player.busy) return;
    const arrangement = instrumentPreview(project, section, track);
    void player.play(
      sectionDialog.open ? 'composer-section' : 'instrument-preview',
      {
        title: project.sections[section].tracks[track].name,
        description: 'Instrument preview',
        async play(context) {
          const { playArrangement } =
            await import('../arrangements/strudel.js');
          await playArrangement(arrangement, undefined, {
            signal: context?.signal,
          });
        },
      },
    );
  }
  get('#preview-instrument').onclick = () =>
    playInstrument(activeSection, activeTrack);
  let looping = true;
  let changeLoop: ((enabled: boolean) => void) | undefined;
  loopSong.addEventListener('click', () => {
    looping = !looping;
    loopSong.setAttribute('aria-pressed', String(looping));
    loopSong.textContent = looping ? '↻ Loop on' : '↻ Loop off';
    changeLoop?.(looping);
  });
  function play(scope: 'song' | 'section'): void {
    if (!valid || (scope === 'song' && !project.playlist.length)) return;
    const snapshot = parseProject(
      scope === 'song'
        ? project
        : {
            ...project,
            name: part().name,
            lanes: defaultLanes(),
            playlist: [sectionEntry(activeSection, 1)],
          },
    );

    const cursor = createPlaybackCursor(snapshot);
    const original = serializeProject(project);
    void player.play(
      scope === 'song' ? 'composer-project' : 'composer-section',
      {
        title: snapshot.name,
        description:
          scope === 'song' ? 'Your song arrangement' : 'Your section',
        async play(context) {
          const { playArrangement } =
            await import('../arrangements/strudel.js');
          let stopCursor: (() => void) | undefined;
          function cleanup() {
            stopCursor?.();
            if (scope === 'song') changeLoop = undefined;
          }
          context?.signal.addEventListener('abort', cleanup, { once: true });
          await playArrangement(projectArrangement(snapshot), undefined, {
            mode: scope === 'song' && !looping ? 'once' : 'loop',
            onLoopControl:
              scope === 'song'
                ? (setLoop) => {
                    changeLoop = setLoop;
                    setLoop(looping);
                  }
                : undefined,
            onEnded() {
              cleanup();
              context?.onEnded();
            },
            signal: context?.signal,
            onClock(readBeat) {
              let frame = 0;
              let previous: ComposerProject | undefined;
              let matches = true;
              let lastPosition = '';
              const marked = new Set<Element>();
              function clear() {
                for (const element of marked)
                  element.removeAttribute('aria-current');
                marked.clear();
              }
              function mark(selector: string, index: number) {
                const element = container.querySelectorAll(selector)[index];
                if (element) {
                  element.setAttribute('aria-current', 'time');
                  marked.add(element);
                }
              }
              function tick() {
                if (previous !== project) {
                  previous = project;
                  matches = serializeProject(project) === original;
                }
                const position = cursor(readBeat(), activeTrack, activeSection);
                const key =
                  position && valid && matches
                    ? [
                        position.section,
                        position.chord,
                        position.melody,
                        activeSection,
                        activeTrack,
                      ].join('/')
                    : '';
                frame = requestAnimationFrame(tick);
                if (
                  lastPosition === key &&
                  [...marked].every((element) => element.isConnected)
                )
                  return;
                lastPosition = key;
                clear();
                if (position && key) {
                  const column = snapshot.playlist[position.section];
                  const sources = column.clips.flatMap((c) =>
                    c && c.kind !== 'drums' ? [c.section] : [],
                  );
                  for (const section of sources)
                    mark('#section-library .section-title', section);
                  if (scope === 'song')
                    mark('#section-timeline .column-head', position.section);
                  if (sources.includes(activeSection)) {
                    mark('#chord-timeline li', position.chord);
                    if (position.melody >= 0) {
                      mark('.melody-step', position.melody);
                      mark('.piano-roll-note', position.melody);
                    }
                  }
                }
              }
              stopCursor = () => {
                cancelAnimationFrame(frame);
                clear();
              };
              tick();
            },
          });
        },
      },
    );
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    play(sectionDialog.open ? 'section' : 'song');
  });
  get('#preview-section').addEventListener('click', () => play('section'));
  get<HTMLButtonElement>('#export-wav').addEventListener('click', async () => {
    if (!valid) return;
    const button = get<HTMLButtonElement>('#export-wav');
    button.disabled = true;
    setMessage('Rendering WAV…');
    try {
      const snapshot = parseProject(project);
      const { exportArrangementWav } =
        await import('../arrangements/strudel.js');
      await exportArrangementWav(projectArrangement(snapshot), snapshot.name);
      setMessage(`Exported “${snapshot.name}” as a WAV file.`);
    } catch (cause) {
      report(cause);
    } finally {
      syncPlayback();
    }
  });
  function hasUnsavedChanges(): boolean {
    return !valid || jsonDirty || serializeProject(project) !== savedSnapshot;
  }
  function renderSaveState(): void {
    get('#project-save-state').textContent = hasUnsavedChanges()
      ? 'Unsaved changes'
      : savedId
        ? 'Saved'
        : 'New project · not saved';
    get('#save-project').textContent = savedId
      ? 'Update saved project'
      : 'Save project';
  }
  function refreshLibrary(selectedId = savedId): void {
    const entries = library.list();
    savedSelect.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = entries.length
      ? 'Choose a project…'
      : 'No saved projects yet';
    savedSelect.append(placeholder);
    for (const entry of entries) {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = `${entry.project.name} · ${new Date(entry.updatedAt).toLocaleString()}`;
      savedSelect.append(option);
    }
    savedSelect.value = selectedId ?? '';
    syncLibrarySelection();
  }
  function syncLibrarySelection(): void {
    for (const selector of ['#load-project', '#delete-project'])
      get<HTMLButtonElement>(selector).disabled = !savedSelect.value;
  }
  savedSelect.addEventListener('change', syncLibrarySelection);
  function canReplaceProject(): boolean {
    return (
      !hasUnsavedChanges() ||
      window.confirm('Discard unsaved edits and the unapplied JSON draft?')
    );
  }
  function save(copy: boolean): void {
    if (!valid) return;
    try {
      const entry = library.save(project, copy ? undefined : savedId);
      savedId = entry.id;
      savedSnapshot = serializeProject(entry.project);
      refreshLibrary();
      renderSaveState();
      setMessage(
        `Saved “${entry.project.name}” in your project library.${jsonDirty ? ' The JSON draft is still unapplied.' : ''}`,
      );
    } catch (cause) {
      report(cause);
    }
  }
  get('#save-project').addEventListener('click', () => save(false));
  get('#save-copy').addEventListener('click', () => save(true));
  get('#new-project').addEventListener('click', () => {
    if (!canReplaceProject()) return;
    savedId = undefined;
    savedSnapshot = serializeProject(exampleProject);
    fill(exampleProject);
    savedSelect.value = '';
    syncLibrarySelection();
    setMessage('New project. Save it to add it to your library.');
  });
  get('#load-project').addEventListener('click', () => {
    try {
      const entry = library.load(savedSelect.value);
      if (!canReplaceProject()) return;
      savedId = entry.id;
      savedSnapshot = serializeProject(entry.project);
      fill(entry.project);
      setMessage(`Opened “${entry.project.name}”.`);
    } catch (cause) {
      report(cause);
    }
  });
  get('#delete-project').addEventListener('click', () => {
    try {
      const entry = library.load(savedSelect.value);
      if (
        !window.confirm(
          `Delete “${entry.project.name}” from this browser's library?`,
        )
      )
        return;
      library.remove(entry.id);
      if (savedId === entry.id) {
        savedId = undefined;
        savedSnapshot = '';
      }
      refreshLibrary();
      renderSaveState();
      setMessage(
        `Deleted “${entry.project.name}”. The open composition is still available to save or export.`,
      );
    } catch (cause) {
      report(cause);
    }
  });
  get('#export-project').addEventListener('click', () => {
    const url = URL.createObjectURL(
      new Blob([serializeProject(project)], { type: 'application/json' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${project.name.replace(/[^a-z0-9-]/gi, '-').slice(0, 60) || 'composition'}.json`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(
      'Project exported. Import this JSON file to continue on another browser.',
    );
  });
  get<HTMLInputElement>('#import-project').addEventListener(
    'change',
    async (event) => {
      const input = event.currentTarget as HTMLInputElement;
      try {
        const file = input.files?.[0];
        if (!file) return;
        if (file.size > 100_000)
          throw new Error('Project file must be under 100 KB.');
        const next = readProject(await file.text());
        if (!canReplaceProject()) return;
        savedId = undefined;
        savedSnapshot = '';
        fill(next);
        savedSelect.value = '';
        syncLibrarySelection();
        setMessage(`Imported “${next.name}”. Save in browser to keep it here.`);
      } catch (cause) {
        report(cause);
      } finally {
        input.value = '';
      }
    },
  );
  for (const [button, source, message] of [
    [
      '#copy-repl',
      '#repl-code',
      'Strudel code copied. Paste into strudel.cc and press Play.',
    ],
    [
      '#copy-project-code',
      '#project-code',
      'TypeScript copied. Save it in a file at the repository root.',
    ],
  ] as const) {
    get(button).addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(get(source).textContent ?? '');
        setMessage(message);
      } catch {
        setMessage(
          'Clipboard unavailable. Select the generated code and copy it manually.',
        );
      }
    });
  }
  json.addEventListener('input', () => {
    jsonDirty = true;
    renderSaveState();
    setMessage(
      'JSON draft edited. Apply JSON to use it for preview and saving.',
    );
  });
  get('#apply-json').addEventListener('click', () => {
    try {
      const next = readProject(json.value);
      fill(next, false);
      setMessage(
        'JSON applied. Controls, preview, and generated TypeScript now use this project.',
      );
    } catch (cause) {
      report(cause);
    }
  });
  get('#reset-json').addEventListener('click', () => {
    jsonDirty = false;
    json.value = serializeProject(project);
    renderSaveState();
    setMessage('JSON reset to the current valid controls.');
  });
  const codeArea = get<HTMLDivElement>('#project-code-area');
  const codeToggle = get<HTMLButtonElement>('#toggle-code');
  codeToggle.addEventListener('click', () => {
    const expanded = codeToggle.getAttribute('aria-expanded') === 'true';
    codeToggle.setAttribute('aria-expanded', String(!expanded));
    codeToggle.innerHTML = expanded
      ? 'Show code and JSON <span>⌄</span>'
      : 'Hide code and JSON <span>⌃</span>';
    codeArea.hidden = expanded;
  });
  const views = ['repl', 'typescript', 'json'] as const;
  for (const kind of views)
    get(`#show-${kind}`).addEventListener('click', () => {
      for (const view of views) {
        get(`#${view}-panel`).hidden = kind !== view;
        get(`#show-${view}`).setAttribute(
          'aria-pressed',
          String(kind === view),
        );
      }
    });
  fill(project);
  try {
    refreshLibrary();
  } catch (cause) {
    report(cause);
  }
  return syncPlayback;
}
