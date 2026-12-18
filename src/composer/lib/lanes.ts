import type { ComposerProject, ComposerSection } from './project.js';

export const laneTypes = ['section', 'instrument', 'drums'] as const;
export type LaneType = (typeof laneTypes)[number];
export const maxLaneNameLength = 80;
export interface Lane {
  readonly name?: string;
  readonly kind: LaneType;
  readonly muted: boolean;
  readonly solo: boolean;
}
export type Clip =
  | { kind: 'section'; section: number }
  | { kind: 'instrument'; section: number; track: number }
  | { kind: 'drums'; pattern: number };
export interface PlaylistEntry {
  readonly clips: readonly (Clip | null)[];
  readonly repeat: number;
}
export function lane(kind: LaneType): Lane {
  return { kind, muted: false, solo: false };
}
export function parseLanes(value: unknown): Lane[] {
  if (!Array.isArray(value)) throw new RangeError('Expected playlist rows.');
  return value.map((row: unknown) => {
    if (
      !row ||
      typeof row !== 'object' ||
      !('kind' in row) ||
      !('muted' in row) ||
      typeof row.muted !== 'boolean' ||
      !('solo' in row) ||
      typeof row.solo !== 'boolean'
    )
      throw new RangeError('Invalid playlist row.');
    const kind = laneTypes.find((k) => k === row.kind);
    if (!kind) throw new RangeError('Unknown row type.');
    const name = 'name' in row ? row.name : '';
    if (typeof name !== 'string' || name.trim().length > maxLaneNameLength)
      throw new RangeError(
        `Track name must be text up to ${maxLaneNameLength} characters.`,
      );
    return {
      kind,
      ...(name.trim() ? { name: name.trim() } : {}),
      muted: row.muted,
      solo: row.solo,
    };
  });
}
export function parseClips(
  value: unknown,
  lanes: readonly Lane[],
  sections: readonly ComposerSection[],
  patterns: number,
  legacyBeats?: readonly (number | null)[],
): (Clip | null)[] {
  if (!Array.isArray(value) || value.length !== lanes.length)
    throw new RangeError('Each column needs one clip or null per row.');
  return lanes.map(({ kind }, i): Clip | null => {
    const clip: unknown = value[i];
    if (clip === null) return null;
    if (
      !clip ||
      typeof clip !== 'object' ||
      !('kind' in clip) ||
      clip.kind !== kind
    )
      throw new RangeError('Clip must match row type.');
    if (kind === 'drums' && 'pattern' in clip) {
      const pattern = clip.pattern;
      if (
        typeof pattern !== 'number' ||
        !Number.isInteger(pattern) ||
        pattern < 0 ||
        pattern >= patterns ||
        'section' in clip
      )
        throw new RangeError('Invalid drum pattern reference.');
      return { kind, pattern };
    }
    const section = 'section' in clip ? clip.section : null;
    if (
      typeof section !== 'number' ||
      !Number.isInteger(section) ||
      !sections[section]
    )
      throw new RangeError('Invalid section reference.');
    if (kind === 'instrument') {
      const track = 'track' in clip ? clip.track : null;
      if (
        typeof track !== 'number' ||
        !Number.isInteger(track) ||
        !sections[section].tracks[track]
      )
        throw new RangeError('Invalid instrument reference.');
      return { kind, section, track };
    }
    if (kind === 'drums') {
      if (!legacyBeats)
        throw new RangeError('Drums require a pattern reference.');
      const pattern = legacyBeats[section];
      return pattern === null ? null : { kind, pattern };
    }
    return { kind, section };
  });
}
export function sectionEntry(
  section: number,
  repeat: number,
  pattern?: number | null,
): PlaylistEntry {
  return {
    repeat,
    clips: [
      { kind: 'section', section },
      pattern == null ? null : { kind: 'drums', pattern },
    ],
  };
}
export function defaultLanes() {
  return [lane('section'), lane('drums')];
}
export function columnPlan(project: ComposerProject, entry: PlaylistEntry) {
  const solo = project.lanes.some((row) => row.solo);
  let bars = 1;
  const instruments: { section: number; track?: number }[] = [];
  const drums: Extract<Clip, { kind: 'drums' }>[] = [];
  let name = '';
  entry.clips.forEach((clip, i) => {
    if (!clip) return;
    if (clip.kind !== 'drums') {
      const part = project.sections[clip.section];
      name ||= part.name;
      bars = Math.max(
        bars,
        Math.ceil((part.degrees.length * part.beatsPerChord) / 4),
      );
    }
    const row = project.lanes[i];
    if (row.muted || (solo && !row.solo)) return;
    if (clip.kind === 'drums') drums.push(clip);
    else instruments.push(clip);
  });
  return { name: name || 'Drums', bars, instruments, drums };
}
