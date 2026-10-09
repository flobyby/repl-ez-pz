import { mountDrumEditor } from './drum-editor.js';
import { createProgression } from '../progressions/lib/progression.js';
import { arrangementDurationInBeats } from '../arrangements/lib/arrangement.js';
import { exampleProject } from './example.js';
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
  type ComposerProject,
} from './lib/project.js';
import type { PlaygroundPlayer } from '../playground/lib/player.js';

const storageKey = 'repl-ez-pz.composer.project.v1';
export function mountComposer(
  container: HTMLElement,
  player: PlaygroundPlayer,
): () => void {
  container.innerHTML = `
    <div class="composer-heading"><div><p class="eyebrow">YOUR MUSICAL SKETCHBOOK</p><h2>Start with a few chords.</h2></div><div class="project-actions"><button id="save-project">Save in browser</button><button id="load-project">Load saved</button><button id="export-project">Export JSON ↓</button><label class="file-button">Import JSON ↑<input id="import-project" type="file" accept=".json,application/json" /></label></div></div>
    <p id="project-message" class="muted" role="status">Projects save on this browser. Export a JSON file to keep a portable copy.</p>
    <div class="composer-layout"><form id="composer-form" class="settings-panel">
      <label>Project name<input name="name" maxlength="80" /></label>
      <div class="field-pair"><label>Key<select name="tonic"></select></label><label>Scale<select name="mode"></select></label></div>
      <div class="field-pair"><label>Tempo · BPM<input name="bpm" type="number" min="40" max="240" step="any" /></label><label>Instrument<select name="instrument"></select></label></div>
      <div class="field-pair"><label>Voicing<select name="voicing"><option value="smooth">Smooth voice leading</option><option value="root">Root position</option></select></label><label>Spacing<select name="spacing"><option value="closed">Closed</option><option value="drop2">Open · drop-2</option></select></label></div>
      <div class="field-pair"><label>Root octave<input name="octave" type="number" min="2" max="5" step="1" /></label><label>Beats per chord<input name="beatsPerChord" type="number" min="0.25" max="16" step="any" /></label></div>
      <div class="chord-heading"><h3>Chord progression</h3><button id="add-chord" type="button">＋ Add chord</button></div><div id="chord-inputs"></div>
      <p class="field-help">Uppercase = major, lowercase = minor. Try ii7 · V7 · Imaj7. Smooth voicing uses equal voice counts.</p>
      <p id="project-error" class="error" role="alert"></p><button id="preview-project" class="primary" type="submit">▶ Play your composition</button>
    </form><div class="composition-panel"><div class="timeline-heading"><div><p class="eyebrow">THE PHRASE</p><h3 id="phrase-title"></h3></div><span id="phrase-length" class="badge"></span></div><ol id="chord-timeline" class="chord-timeline"></ol>
      <section id="drum-editor" class="drum-editor" aria-label="Drum composer"></section>
      <div class="code-tabs" role="group" aria-label="Project code view"><button id="show-typescript" aria-pressed="true">Generated TypeScript</button><button id="show-json" aria-pressed="false">Edit project JSON</button></div>
      <div id="typescript-panel"><div class="code-toolbar"><span>Save as composition.ts in the repository root</span><button id="copy-project-code">Copy code</button></div><pre tabindex="0" aria-label="Generated TypeScript"><code id="project-code"></code></pre></div>
      <div id="json-panel" hidden><p class="muted">Tweak the project definition, then apply it to update the controls and preview. TypeScript is generated from this project.</p><label for="project-json">Project JSON</label><textarea id="project-json" class="json-editor" spellcheck="false"></textarea><div class="json-actions"><button id="apply-json" class="primary">Apply JSON</button><button id="reset-json">Reset to controls</button></div></div>
      <p class="field-help">4/4 phrase · loops until stopped. Changes are heard on the next Play. A short rest completes the last bar when needed.</p>
    </div></div>`;
  const get = <T extends HTMLElement>(selector: string): T => {
    const node = container.querySelector<T>(selector);
    if (!node) throw new Error(`Missing composer control: ${selector}`);
    return node;
  };
  const form = get<HTMLFormElement>('#composer-form');
  const field = (name: string) =>
    get<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
  const message = get<HTMLParagraphElement>('#project-message');
  const error = get<HTMLParagraphElement>('#project-error');
  const code = get<HTMLElement>('#project-code');
  const json = get<HTMLTextAreaElement>('#project-json');
  const preview = get<HTMLButtonElement>('#preview-project');
  const chords = get<HTMLDivElement>('#chord-inputs');
  let project: ComposerProject = exampleProject;
  let valid = true;
  let jsonDirty = false;
  const drumEditor = mountDrumEditor(
    get('#drum-editor'),
    project.drums,
    update,
  );
  const labels: Record<string, string> = {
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
  function readDegrees(): string[] {
    return Array.from(
      chords.querySelectorAll<HTMLSelectElement>('select'),
      (select) => select.value,
    );
  }
  function renderChords(degrees: readonly string[]): void {
    chords.replaceChildren();
    degrees.forEach((degree, index) => {
      const row = document.createElement('div');
      row.className = 'chord-row';
      const label = document.createElement('label');
      label.textContent = `Chord ${index + 1}`;
      const select = document.createElement('select');
      select.className = 'degree-input';
      for (const value of projectDegrees) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value;
        select.append(option);
      }
      select.value = degree;
      label.append(select);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove chord ${index + 1}`);
      remove.disabled = degrees.length === 1;
      remove.addEventListener('click', () => {
        const values = readDegrees();
        values.splice(index, 1);
        renderChords(values);
        update();
      });
      row.append(label, remove);
      chords.append(row);
    });
  }
  function syncPlayback(): void {
    preview.disabled = !valid || player.busy;
    for (const selector of [
      '#save-project',
      '#export-project',
      '#copy-project-code',
    ])
      get<HTMLButtonElement>(selector).disabled = !valid;
  }
  function render(): void {
    code.textContent = projectCode(project);
    if (!jsonDirty) json.value = serializeProject(project);
    get('#phrase-title').textContent = project.name;
    const duration = arrangementDurationInBeats(projectArrangement(project));
    get('#phrase-length').textContent =
      `${duration / 4} bars · ${project.bpm} BPM`;
    const timeline = get<HTMLOListElement>('#chord-timeline');
    timeline.replaceChildren();
    createProgression(project.tonic, project.degrees, {
      mode: project.mode,
    }).forEach((chord, index) => {
      const item = document.createElement('li');
      const degree = document.createElement('strong');
      degree.textContent = project.degrees[index];
      const pitches = document.createElement('span');
      pitches.textContent = chord.notes.join(' · ');
      const duration = document.createElement('small');
      duration.textContent = `${project.beatsPerChord} beats`;
      item.append(degree, pitches, duration);
      timeline.append(item);
    });
    const rest = duration - project.degrees.length * project.beatsPerChord;
    if (rest > 0) {
      const item = document.createElement('li');
      item.className = 'rest';
      item.textContent = `${rest} beat rest`;
      timeline.append(item);
    }
    get<HTMLButtonElement>('#add-chord').disabled = readDegrees().length >= 16;
    syncPlayback();
  }
  function fill(next: ComposerProject): void {
    project = next;
    valid = true;
    jsonDirty = false;
    error.textContent = '';
    for (const name of [
      'name',
      'tonic',
      'mode',
      'bpm',
      'instrument',
      'spacing',
      'octave',
      'voicing',
      'beatsPerChord',
    ] as const)
      field(name).value = String(project[name]);
    drumEditor.fill(project.drums);
    renderChords(project.degrees);
    render();
  }
  function update(): void {
    try {
      project = parseProject({
        version: 2,
        drums: drumEditor.read(),
        name: field('name').value,
        tonic: field('tonic').value,
        mode: field('mode').value,
        degrees: readDegrees(),
        bpm: Number(field('bpm').value),
        instrument: field('instrument').value,
        spacing: field('spacing').value,
        octave: Number(field('octave').value),
        voicing: field('voicing').value,
        beatsPerChord: Number(field('beatsPerChord').value),
      });
      valid = true;
      error.textContent = '';
      render();
    } catch (cause) {
      valid = false;
      error.textContent =
        cause instanceof Error ? cause.message : 'Check your settings.';
      code.textContent = 'Correct the settings to generate code.';
      syncPlayback();
    }
  }
  form.addEventListener('input', update);
  get('#add-chord').addEventListener('click', () => {
    const values = readDegrees();
    if (values.length < 16) {
      renderChords([...values, 'I']);
      update();
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!valid) return;
    const snapshot = parseProject(project);
    void player.play('composer-project', {
      title: snapshot.name,
      description: 'Your progression',
      async play(context) {
        const { playArrangement } = await import('../arrangements/strudel.js');
        await playArrangement(projectArrangement(snapshot), undefined, {
          signal: context?.signal,
        });
      },
    });
  });
  get('#save-project').addEventListener('click', () => {
    try {
      localStorage.setItem(storageKey, serializeProject(project));
      setMessage(
        `Saved “${project.name}” in this browser. Export JSON for a portable backup.`,
      );
    } catch (cause) {
      report(cause);
    }
  });
  get('#load-project').addEventListener('click', () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) throw new Error('No saved project yet.');
      const next = readProject(saved);
      fill(next);
      setMessage(`Loaded “${next.name}”.`);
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
        fill(next);
        setMessage(`Imported “${next.name}”. Save in browser to keep it here.`);
      } catch (cause) {
        report(cause);
      } finally {
        input.value = '';
      }
    },
  );
  get('#copy-project-code').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(projectCode(project));
      setMessage(
        'TypeScript copied. Save it in a file at the repository root.',
      );
    } catch {
      setMessage(
        'Clipboard unavailable. Select the generated code and copy it manually.',
      );
    }
  });
  json.addEventListener('input', () => {
    jsonDirty = true;
    setMessage(
      'JSON draft edited. Apply JSON to use it for preview and saving.',
    );
  });
  get('#apply-json').addEventListener('click', () => {
    try {
      const next = readProject(json.value);
      fill(next);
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
    setMessage('JSON reset to the current valid controls.');
  });
  for (const kind of ['typescript', 'json'] as const)
    get(`#show-${kind}`).addEventListener('click', () => {
      get('#typescript-panel').hidden = kind !== 'typescript';
      get('#json-panel').hidden = kind !== 'json';
      get('#show-typescript').setAttribute(
        'aria-pressed',
        String(kind === 'typescript'),
      );
      get('#show-json').setAttribute('aria-pressed', String(kind === 'json'));
    });
  fill(project);
  return syncPlayback;
}
