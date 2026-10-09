import type { Song } from '../../song.js';

export const categories = {
  harmony: 'Chords & harmony',
  rhythm: 'Rhythm & drums',
  patterns: 'Patterns',
  tracks: 'Tracks & instruments',
  arrangements: 'Sections & songs',
} as const;
export type DemoCategory = keyof typeof categories;
export interface DemoEntry {
  readonly id: string;
  readonly category: DemoCategory;
  readonly song: Song;
  readonly sources: readonly { readonly path: string; readonly code: string }[];
}
export function buildCatalog(
  modules: Readonly<Record<string, { default: Song }>>,
  raw: Readonly<Record<string, string>>,
): readonly DemoEntry[] {
  return Object.entries(modules)
    .map(([path, { default: song }]) => {
      const stem = path.slice('./songs/'.length, -3);
      const category: DemoCategory = /arrangements|section/.test(stem)
        ? 'arrangements'
        : /pattern/.test(stem)
          ? 'patterns'
          : /drum|timing|polymeter|polyrhythm/.test(stem)
            ? 'rhythm'
            : /chord|progression|voicing|voice-leading|polyphony|minor|degree|seventh|flat-note/.test(
                  stem,
                )
              ? 'harmony'
              : 'tracks';
      const code = raw[path];
      if (code === undefined) throw new Error(`Missing demo source: ${path}`);
      const example = code.match(/from ['"]\.\.\/([^'"]+\/example)\.js['"]/);
      const examplePath = example ? `./${example[1]}.ts` : undefined;
      const sources = [
        ...(examplePath && raw[examplePath]
          ? [{ path: `src/${examplePath.slice(2)}`, code: raw[examplePath] }]
          : []),
        { path: `src/${path.slice(2)}`, code },
      ];
      return { id: `song-${stem}`, category, song, sources };
    })
    .sort((a, b) => a.song.title.localeCompare(b.song.title));
}
export function filterCatalog(
  entries: readonly DemoEntry[],
  category: DemoCategory | 'all',
  query: string,
): readonly DemoEntry[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return entries.filter(
    (entry) =>
      (category === 'all' || entry.category === category) &&
      words.every((word) =>
        `${entry.song.title} ${entry.song.description} ${categories[entry.category]}`
          .toLowerCase()
          .includes(word),
      ),
  );
}
