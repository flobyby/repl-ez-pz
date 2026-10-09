import {
  bassComposerTrack,
  maxComposerTracks,
  type ComposerTrack,
} from './lib/tracks.js';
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
      <div class="field-pair"><label>Tempo · BPM<input name="bpm" type="number" min="40" max="240" step="any" /></label><label>Beats per chord<input name="beatsPerChord" type="number" min="0.25" max="16" step="any" /></label></div>
      <fieldset class="track-settings"><legend>Pitched tracks</legend><label>Edit track<select id="active-track"></select></label><div class="track-actions"><button id="add-track" type="button">＋ Add bass</button><button id="duplicate-track" type="button">Duplicate</button><button id="remove-track" type="button">Remove</button></div>
      <label>Track name<input name="trackName" maxlength="80" /></label>
      <div class="field-pair"><label>Instrument<select name="instrument"></select></label><label>Root octave<input name="octave" type="number" min="2" max="5" step="1" /></label></div>
      <div class="field-pair"><label>Voicing<select name="voicing"><option value="smooth">Smooth voice leading</option><option value="root">Root position</option><option value="bass">Bass · chord roots</option></select></label><label>Spacing<select name="spacing"><option value="closed">Closed</option><option value="drop2">Open · drop-2</option></select></label></div>
      <div class="field-pair"><label>Volume<input name="gain" type="number" min="0" max="1" step="any" /></label><label class="track-mute"><input name="muted" type="checkbox" /> Mute track</label></div><p class="field-help">Tracks share the progression and timing. Bass voicing plays one root note per chord.</p></fieldset>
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
  let activeTrack = 0;
  const trackSelect = get<HTMLSelectElement>('#active-track');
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
    renderTracks();
    syncPlayback();
  }
  function fill(next: ComposerProject): void {
    project = next;
    activeTrack = 0;
    valid = true;
    jsonDirty = false;
    error.textContent = '';
    for (const name of [
      'name',
      'tonic',
      'mode',
      'bpm',
      'beatsPerChord',
    ] as const)
      field(name).value = String(project[name]);
    fillTrack();
    drumEditor.fill(project.drums);
    renderChords(project.degrees);
    render();
  }
  function renderTracks(): void {
    trackSelect.replaceChildren();
    project.tracks.forEach((track, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = `${index + 1}. ${track.name}${track.muted ? ' · muted' : ''}`;
      trackSelect.append(option);
    });
    trackSelect.value = String(activeTrack);
    get<HTMLButtonElement>('#add-track').disabled =
      project.tracks.length >= maxComposerTracks;
    get<HTMLButtonElement>('#duplicate-track').disabled =
      project.tracks.length >= maxComposerTracks;
    get<HTMLButtonElement>('#remove-track').disabled =
      project.tracks.length === 1;
    field('spacing').disabled = field('voicing').value === 'bass';
  }
  function fillTrack(): void {
    const track = project.tracks[activeTrack];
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
  function changeTracks(
    tracks: readonly ComposerTrack[],
    nextActive: number,
  ): void {
    project = parseProject({ ...project, tracks });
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
    fillTrack();
    renderTracks();
  });
  get('#add-track').addEventListener('click', () => {
    if (!update() || project.tracks.length >= maxComposerTracks) return;
    changeTracks(
      [...project.tracks, bassComposerTrack()],
      project.tracks.length,
    );
  });
  get('#duplicate-track').addEventListener('click', () => {
    if (!update() || project.tracks.length >= maxComposerTracks) return;
    const track = project.tracks[activeTrack];
    changeTracks(
      [
        ...project.tracks,
        { ...track, name: `${track.name.slice(0, 73)} (copy)` },
      ],
      project.tracks.length,
    );
  });
  get('#remove-track').addEventListener('click', () => {
    if (!update() || project.tracks.length === 1) return;
    changeTracks(
      project.tracks.filter((_, index) => index !== activeTrack),
      Math.min(activeTrack, project.tracks.length - 2),
    );
  });
  function update(): boolean {
    try {
      project = parseProject({
        version: 3,
        tracks: project.tracks.map((track, index) =>
          index === activeTrack
            ? {
                name: field('trackName').value,
                instrument: field('instrument').value,
                spacing: field('spacing').value,
                octave: Number(field('octave').value),
                voicing: field('voicing').value,
                gain: Number(field('gain').value),
                muted: get<HTMLInputElement>('[name="muted"]').checked,
              }
            : track,
        ),
        drums: drumEditor.read(),
        name: field('name').value,
        tonic: field('tonic').value,
        mode: field('mode').value,
        degrees: readDegrees(),
        bpm: Number(field('bpm').value),
        beatsPerChord: Number(field('beatsPerChord').value),
      });
      valid = true;
      error.textContent = '';
      render();
      return true;
    } catch (cause) {
      valid = false;
      error.textContent =
        cause instanceof Error ? cause.message : 'Check your settings.';
      code.textContent = 'Correct the settings to generate code.';
      syncPlayback();
      return false;
    }
  }
  form.addEventListener('input', (event) => {
    if (event.target !== trackSelect) update();
  });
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
