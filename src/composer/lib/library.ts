import { parseProject, readProject, type ComposerProject } from './project.js';

export const projectLibraryKey = 'repl-ez-pz.composer.library.v1';
export const legacyProjectKey = 'repl-ez-pz.composer.project.v1';
export const maxSavedProjects = 50;
export interface SavedProject {
  readonly id: string;
  readonly updatedAt: string;
  readonly project: ComposerProject;
}
export interface ProjectLibrary {
  readonly version: 1;
  readonly projects: readonly SavedProject[];
}
export interface LibraryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function parseProjectLibrary(value: unknown): ProjectLibrary {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new RangeError('Project library must be an object.');
  const data = value as Record<string, unknown>;
  if (
    data.version !== 1 ||
    !Array.isArray(data.projects) ||
    data.projects.length > maxSavedProjects
  )
    throw new RangeError('Invalid project library version or size.');
  const ids = new Set<string>();
  const projects = data.projects.map((value: unknown): SavedProject => {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
      throw new RangeError('Invalid saved project.');
    const entry = value as Record<string, unknown>;
    if (
      typeof entry.id !== 'string' ||
      !entry.id.trim() ||
      entry.id.length > 100 ||
      ids.has(entry.id)
    )
      throw new RangeError('Saved projects need unique IDs.');
    if (
      typeof entry.updatedAt !== 'string' ||
      !Number.isFinite(Date.parse(entry.updatedAt))
    )
      throw new RangeError('Invalid project save date.');
    ids.add(entry.id);
    return {
      id: entry.id,
      updatedAt: entry.updatedAt,
      project: parseProject(entry.project),
    };
  });
  return { version: 1, projects };
}
/** Reads fresh before each mutation and writes only fully validated snapshots. */
export class BrowserProjectLibrary {
  constructor(
    private readonly storage: LibraryStorage,
    private readonly createId: () => string = () => crypto.randomUUID(),
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}
  private read(): ProjectLibrary {
    const stored = this.storage.getItem(projectLibraryKey);
    if (stored !== null)
      return parseProjectLibrary(JSON.parse(stored) as unknown);
    const legacy = this.storage.getItem(legacyProjectKey);
    if (legacy === null) return { version: 1, projects: [] };
    const migrated = parseProjectLibrary({
      version: 1,
      projects: [
        {
          id: 'legacy-project',
          updatedAt: this.now(),
          project: readProject(legacy),
        },
      ],
    });
    this.storage.setItem(projectLibraryKey, JSON.stringify(migrated));
    // Keep the old slot intact as a migration backup; the new library is authoritative.
    return migrated;
  }
  list(): readonly SavedProject[] {
    return [...this.read().projects].sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    );
  }
  load(id: string): SavedProject {
    const entry = this.read().projects.find((entry) => entry.id === id);
    if (!entry)
      throw new RangeError('That saved project is no longer in the library.');
    return entry;
  }
  save(project: ComposerProject, id?: string): SavedProject {
    const library = this.read();
    if (id !== undefined && !library.projects.some((entry) => entry.id === id))
      throw new RangeError(
        'That saved project was removed. Save as a copy instead.',
      );
    const entry: SavedProject = {
      id: id ?? this.createId(),
      updatedAt: this.now(),
      project: parseProject(project),
    };
    if (
      id === undefined &&
      library.projects.some((item) => item.id === entry.id)
    )
      throw new RangeError('A project with that ID already exists.');
    const next = parseProjectLibrary({
      version: 1,
      projects:
        id === undefined
          ? [...library.projects, entry]
          : library.projects.map((item) => (item.id === id ? entry : item)),
    });
    this.storage.setItem(projectLibraryKey, JSON.stringify(next));
    return entry;
  }
  remove(id: string): void {
    const library = this.read();
    if (!library.projects.some((entry) => entry.id === id))
      throw new RangeError('That saved project is no longer in the library.');
    const next = {
      ...library,
      projects: library.projects.filter((entry) => entry.id !== id),
    };
    this.storage.setItem(projectLibraryKey, JSON.stringify(next));
  }
}
