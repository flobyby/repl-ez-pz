import type { Song } from './song.js';
import { mountDiscoveryTour } from './discovery/tour.js';
import {
  buildCatalog,
  filterCatalog,
  categories,
  type DemoCategory,
  type DemoEntry,
} from './playground/lib/catalog.js';
import {
  PlaygroundPlayer,
  type PlaybackState,
} from './playground/lib/player.js';
import { mountComposer } from './composer/editor.js';
import './playground/studio.css';
import './playground/console.css';

const modules = import.meta.glob<{ default: Song }>('./songs/*.ts', {
  eager: true,
});
const raw = import.meta.glob<string>(['./songs/*.ts', './**/example.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const entries = buildCatalog(modules, raw);
function get<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing studio element: ${selector}`);
  return node;
}
const list = get<HTMLUListElement>('#songs');
const status = get<HTMLParagraphElement>('#status');
const stop = get<HTMLButtonElement>('#stop');
const search = get<HTMLInputElement>('#search');
let syncComposer = () => {};
const playButtons = new Map<string, HTMLButtonElement>();
const cards = new Map<string, HTMLLIElement>();
const player = new PlaygroundPlayer(async () => {
  const { hush, resetGlobalEffects } = await import('@strudel/web');
  hush();
  // Disconnect sustained notes and effect tails after stopping the scheduler.
  resetGlobalEffects();
}, renderPlayback);
function renderPlayback(state: PlaybackState): void {
  const messages: Record<PlaybackState['phase'], string> = {
    idle: 'Stopped.',
    loading: `Preparing ${state.title}…`,
    playing: `Playing: ${state.title}`,
    stopping: 'Stopping…',
    finished: `Finished: ${state.title}`,
    error: state.error ?? 'Playback failed.',
  };
  status.textContent = messages[state.phase];
  get('#transport-dot').classList.toggle('playing', state.phase === 'playing');
  stop.disabled = player.busy || state.phase !== 'playing';
  for (const [id, button] of playButtons) {
    button.disabled = player.busy;
    button.textContent =
      state.id === id && state.phase === 'playing' ? '↻ Restart' : '▶ Play';
    cards
      .get(id)
      ?.classList.toggle(
        'is-playing',
        state.id === id && state.phase === 'playing',
      );
  }
  syncComposer();
}
syncComposer = mountComposer(
  get('#composer'),
  player,
  get<HTMLButtonElement>('#play-song'),
  get<HTMLButtonElement>('#loop-song'),
);
stop.addEventListener('click', () => {
  void player.stop();
});
let category: DemoCategory | 'all' = 'all';
let selected: DemoEntry =
  entries.find((entry) => entry.id === 'song-degree-progression') ?? entries[0];
const sourceFile = get<HTMLSelectElement>('#source-file');
function renderSource(): void {
  get('#source-code').textContent =
    selected.sources[Number(sourceFile.value) || 0].code;
  get('#copy-status').textContent = '';
}
function select(entry: DemoEntry): void {
  selected = entry;
  get('#source-title').textContent = entry.song.title;
  get('#source-description').textContent = entry.song.description;
  sourceFile.replaceChildren();
  entry.sources.forEach((source, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = source.path;
    sourceFile.append(option);
  });
  for (const [id, card] of cards)
    card.classList.toggle('is-selected', id === entry.id);
  renderSource();
}
sourceFile.addEventListener('change', renderSource);
get('#copy-source').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(get('#source-code').textContent ?? '');
    get('#copy-status').textContent =
      'Copied! Imports are relative to the selected file.';
  } catch {
    get('#copy-status').textContent =
      'Clipboard unavailable. Select the code and copy it manually.';
  }
});
for (const entry of entries) {
  const card = document.createElement('li');
  card.id = entry.id;
  card.tabIndex = -1;
  card.className = 'demo-card';
  const badge = document.createElement('p');
  badge.className = 'eyebrow';
  badge.textContent = categories[entry.category];
  const title = document.createElement('h3');
  title.textContent = entry.song.title;
  const description = document.createElement('p');
  description.className = 'demo-description';
  description.textContent = entry.song.description;
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const play = document.createElement('button');
  play.textContent = '▶ Play';
  play.className = 'primary';
  play.setAttribute('aria-label', `Play ${entry.song.title}`);
  play.addEventListener('click', () => {
    select(entry);
    void player.play(entry.id, entry.song);
  });
  const code = document.createElement('button');
  code.textContent = 'View code ↗';
  code.setAttribute('aria-label', `View code for ${entry.song.title}`);
  code.addEventListener('click', () => {
    select(entry);
    get('#source-title').scrollIntoView({ block: 'nearest' });
  });
  actions.append(play, code);
  card.append(badge, title, description, actions);
  list.append(card);
  cards.set(entry.id, card);
  playButtons.set(entry.id, play);
}
const categoryButtons = new Map<DemoCategory | 'all', HTMLButtonElement>();
for (const [key, label] of [
  ['all', 'All examples'],
  ...Object.entries(categories),
] as [DemoCategory | 'all', string][]) {
  const button = document.createElement('button');
  button.textContent = label;
  button.addEventListener('click', () => {
    category = key;
    filter();
  });
  get('#categories').append(button);
  categoryButtons.set(key, button);
}
function filter(): void {
  const visible = filterCatalog(entries, category, search.value);
  const ids = new Set(visible.map((entry) => entry.id));
  for (const [id, card] of cards) card.hidden = !ids.has(id);
  for (const [key, button] of categoryButtons)
    button.setAttribute('aria-pressed', String(key === category));
  get('#result-count').textContent =
    `${visible.length} of ${entries.length} examples`;
  get('#empty-results').hidden = visible.length > 0;
}
search.addEventListener('input', filter);
function show(view: 'composer' | 'demos'): void {
  get('#loop-song').hidden = view !== 'composer';
  get('#play-song').hidden = view !== 'composer';
  get('#composer').hidden = view !== 'composer';
  get('#demo-browser').hidden = view !== 'demos';
  get('#show-composer').setAttribute(
    'aria-pressed',
    String(view === 'composer'),
  );
  get('#show-demos').setAttribute('aria-pressed', String(view === 'demos'));
}
get('#show-composer').addEventListener('click', () => show('composer'));
get('#show-demos').addEventListener('click', () => show('demos'));
function revealDemo(id: string): void {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) return;
  show('demos');
  category = 'all';
  search.value = '';
  filter();
  select(entry);
  cards.get(id)?.scrollIntoView({ block: 'center' });
  cards.get(id)?.focus({ preventScroll: true });
}
mountDiscoveryTour(get('#discover'), revealDemo);
window.addEventListener('hashchange', () => revealDemo(location.hash.slice(1)));
filter();
select(selected);
renderPlayback(player.state);
if (location.hash) revealDemo(location.hash.slice(1));
