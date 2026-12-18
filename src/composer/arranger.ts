import { instrumentIcons, setIcon } from './instrument-icons.js';
import {
  columnPlan,
  lane,
  laneTypes,
  maxLaneNameLength,
  type Clip,
  type Lane,
  type LaneType,
  type PlaylistEntry,
} from './lib/lanes.js';
import type { ComposerProject } from './lib/project.js';

const labels = {
  section: 'Section',
  instrument: 'Instrument',
  drums: 'Drums',
} as const;
type Drag =
  | { source: 'column'; index: number }
  | { source: 'clip'; row: number; index: number }
  | { source: 'library' | 'drums'; index: number };
type Actions = {
  preview: (section: number, track: number) => void;
  change: (lanes: readonly Lane[], playlist: readonly PlaylistEntry[]) => void;
  edit: (clip: Clip) => void;
  append: (section: number, position: number) => void;
  drag: () => Drag | undefined;
  start: (drag: Drag | undefined) => void;
};
function button(
  text: string,
  label: string,
  click: () => void,
  disabled = false,
) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.title = label;
  el.setAttribute('aria-label', label);
  el.disabled = disabled;
  el.onclick = click;
  return el;
}
export function renderArranger(
  host: HTMLElement,
  project: ComposerProject,
  actions: Actions,
) {
  const { lanes, playlist } = project;
  const scroll = host.scrollLeft;
  host.replaceChildren();
  const grid = document.createElement('div');
  grid.className = 'arrange-grid';
  grid.style.gridTemplateColumns =
    '148px ' +
    (playlist.length ? `repeat(${playlist.length}, 212px)` : '') +
    ' 130px';
  host.append(grid);
  function drag(el: HTMLElement, value: Drag) {
    el.draggable = true;
    el.ondragstart = (e) => {
      actions.start(value);
      e.dataTransfer?.setData('text/plain', el.textContent ?? 'clip');
    };
    el.ondragend = () => actions.start(undefined);
  }
  function drop(
    el: HTMLElement,
    accept: (d: Drag) => boolean,
    apply: (d: Drag) => void,
  ) {
    el.ondragover = (e) => {
      const d = actions.drag();
      if (d && accept(d)) {
        e.preventDefault();
        el.classList.add('receiving');
      }
    };
    el.ondragleave = () => el.classList.remove('receiving');
    el.ondrop = (e) => {
      e.preventDefault();
      el.classList.remove('receiving');
      const d = actions.drag();
      actions.start(undefined);
      if (d && accept(d)) apply(d);
    };
  }
  function cell(className: string) {
    const el = document.createElement('div');
    el.className = className;
    grid.append(el);
    return el;
  }
  function move(from: number, to: number) {
    const list = [...playlist];
    list.splice(to, 0, list.splice(from, 1)[0]);
    actions.change(lanes, list);
  }
  function dropColumn(target: HTMLElement, i: number) {
    drop(
      target,
      (d) => d.source === 'column' || d.source === 'library',
      (d) => {
        if (d.source === 'column') move(d.index, i);
        if (d.source === 'library') actions.append(d.index, i);
      },
    );
  }
  cell('row-head ruler').textContent = 'Tracks';
  let bar = 1;
  playlist.forEach((entry, i) => {
    const head = cell('column-head');
    const duration = columnPlan(project, entry).bars;
    const title = button(
      `⠿ Bar ${bar} · ${duration} bars`,
      'Drag to move column',
      () => {},
    );
    bar += duration * entry.repeat;
    drag(title, { source: 'column', index: i });
    dropColumn(head, i);
    const controls = document.createElement('div');
    const repeat = (delta: number) =>
      actions.change(
        lanes,
        playlist.map((e, j) =>
          j === i ? { ...e, repeat: e.repeat + delta } : e,
        ),
      );
    controls.append(
      button('←', 'Move earlier', () => move(i, i - 1), i === 0),
      button('−', 'Decrease repeats', () => repeat(-1), entry.repeat === 1),
      '×' + entry.repeat,
      button('+', 'Increase repeats', () => repeat(1), entry.repeat === 16),
      button(
        '→',
        'Move later',
        () => move(i, i + 1),
        i === playlist.length - 1,
      ),
      button('×', 'Remove column', () =>
        actions.change(
          lanes,
          playlist.filter((_, j) => j !== i),
        ),
      ),
    );
    head.append(title, controls);
  });
  const end = cell('column-end');
  end.append(
    button('+ Column', 'Add empty column', () =>
      actions.change(lanes, [
        ...playlist,
        { repeat: 1, clips: lanes.map(() => null) },
      ]),
    ),
  );
  dropColumn(end, playlist.length);
  function rowOrder(indices: number[]) {
    actions.change(
      indices.map((i) => lanes[i]),
      playlist.map((e) => ({ ...e, clips: indices.map((i) => e.clips[i]) })),
    );
  }
  const choices: Record<LaneType, { name: string; clip: Clip }[]> = {
    section: [],
    instrument: [],
    drums: [],
  };
  project.sections.forEach((part, section) => {
    choices.section.push({
      name: part.name,
      clip: { kind: 'section', section },
    });
    part.tracks.forEach((t, track) =>
      choices.instrument.push({
        name: part.name + ' / ' + t.name,
        clip: { kind: 'instrument', section, track },
      }),
    );
  });
  project.drumPatterns.forEach((pattern, i) =>
    choices.drums.push({
      name: pattern.name,
      clip: { kind: 'drums', pattern: i },
    }),
  );
  const dialog = document.createElement('dialog');
  dialog.className = 'rename-track';
  dialog.setAttribute('aria-label', 'Rename track');
  dialog.innerHTML = `<form method="dialog">
    <label>Track name<input type="text" maxlength="${maxLaneNameLength}" autocomplete="off"></label>
    <p class="field-help">Clear the name to restore the default label.</p>
    <button type="button">Cancel</button> <button class="primary" type="submit">Save name</button>
  </form>`;
  const input = dialog.querySelector('input')!;
  dialog.querySelector('button')!.onclick = () => dialog.close();
  host.append(dialog);
  lanes.forEach((row, r) => {
    const head = cell('row-head ' + row.kind);
    const label = row.name ?? labels[row.kind];
    const title = button(
      `${r + 1} · ${label}`,
      `Rename track ${r + 1}: ${label}`,
      () => {
        input.value = row.name ?? '';
        input.placeholder = labels[row.kind];
        dialog.onsubmit = (event) => {
          event.preventDefault();
          const name = input.value.trim();
          dialog.close();
          if (name === (row.name ?? '')) return;
          actions.change(
            lanes.map((l, i) => (i === r ? { ...l, name } : l)),
            playlist,
          );
          host
            .querySelectorAll<HTMLButtonElement>('.track-title')
            [r]?.focus({ preventScroll: true });
        };
        dialog.showModal();
        input.select();
      },
    );
    title.className = 'track-title';
    title.title = `${label} · ${labels[row.kind]} · Click to rename`;
    const tools = document.createElement('div');
    for (const key of ['muted', 'solo'] as const) {
      const toggle = button(
        key === 'muted' ? 'M' : 'S',
        key === 'muted' ? 'Mute row' : 'Solo row',
        () =>
          actions.change(
            lanes.map((l, i) => (i === r ? { ...l, [key]: !l[key] } : l)),
            playlist,
          ),
      );
      toggle.setAttribute('aria-pressed', String(row[key]));
      tools.append(toggle);
    }
    const order = lanes.map((_, i) => i);
    const shift = (to: number) => {
      order.splice(to, 0, order.splice(r, 1)[0]);
      rowOrder(order);
    };
    tools.append(
      button('↑', 'Move row up', () => shift(r - 1), r === 0),
      button('↓', 'Move row down', () => shift(r + 1), r === lanes.length - 1),
      button('×', 'Remove row', () => rowOrder(order.filter((i) => i !== r))),
    );
    head.append(title, tools);
    playlist.forEach((entry, i) => {
      const clip = entry.clips[r];
      const box = cell('clip-cell ' + row.kind);
      if (row.muted || (!row.solo && lanes.some((l) => l.solo)))
        box.classList.add('quiet');
      const select = document.createElement('select');
      select.setAttribute(
        'aria-label',
        `${label} row ${r + 1}, column ${i + 1}`,
      );
      select.add(new Option('— Empty —', ''));
      const options = choices[row.kind];
      options.forEach(({ name, clip: choice }, j) => {
        const selected = JSON.stringify(choice) === JSON.stringify(clip);
        select.add(new Option(name, String(j), false, selected));
      });
      function assign(next: Clip | null) {
        actions.change(
          lanes,
          playlist.map((e, j) =>
            i === j
              ? { ...e, clips: e.clips.map((c, k) => (k === r ? next : c)) }
              : e,
          ),
        );
      }
      select.onchange = () =>
        assign(select.value === '' ? null : options[Number(select.value)].clip);
      box.append(select);
      if (clip) {
        if (clip.kind === 'drums') setIcon(select, instrumentIcons.drums);
        if (clip.kind === 'instrument')
          setIcon(
            select,
            instrumentIcons[
              project.sections[clip.section].tracks[clip.track].instrument
            ],
          );
        const edit = button('⠿ Edit', 'Edit source or drag to swap clips', () =>
          actions.edit(clip),
        );
        drag(edit, { source: 'clip', row: r, index: i });
        box.append(edit);
        if (clip.kind === 'instrument')
          box.append(
            button('▶ Listen', 'Preview instrument', () =>
              actions.preview(clip.section, clip.track),
            ),
          );
        if ('section' in clip)
          box.style.borderLeftColor = `hsl(${(clip.section * 137 + 150) % 360} 45% 45%)`;
      }
      drop(
        box,
        (d) =>
          d.source === 'clip'
            ? lanes[d.row].kind === row.kind
            : d.source === 'library'
              ? row.kind === 'section'
              : d.source === 'drums'
                ? row.kind === 'drums'
                : true,
        (d) => {
          if (d.source === 'column') move(d.index, i);
          if (d.source === 'library')
            assign({ kind: 'section', section: d.index });
          if (d.source === 'drums') assign({ kind: 'drums', pattern: d.index });
          if (d.source === 'clip') {
            const columns = playlist.map((e) => ({
              ...e,
              clips: [...e.clips],
            }));
            columns[i].clips[r] = playlist[d.index].clips[d.row];
            columns[d.index].clips[d.row] = clip;
            actions.change(lanes, columns);
          }
        },
      );
    });
    cell('row-end');
  });
  const add = cell('add-rows');
  for (const kind of laneTypes)
    add.append(
      button('+ ' + labels[kind], 'Add ' + labels[kind] + ' row', () =>
        actions.change(
          [...lanes, lane(kind)],
          playlist.map((e) => ({ ...e, clips: [...e.clips, null] })),
        ),
      ),
    );
  host.scrollLeft = scroll;
}
export type { Drag };
