import { serializeProject, type ComposerProject } from './project.js';

export interface ProjectSnapshot {
  readonly project: ComposerProject;
  readonly section: number;
  readonly track: number;
}

const maxEdits = 100;

export class ProjectHistory {
  private past: ProjectSnapshot[] = [];
  private future: ProjectSnapshot[] = [];
  private grouping = false;

  constructor(private current: ProjectSnapshot) {}

  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }

  endGroup(): void {
    this.grouping = false;
  }

  record(next: ProjectSnapshot, typing = false): void {
    // Navigation updates the selection restored with this revision.
    if (
      serializeProject(next.project) !== serializeProject(this.current.project)
    ) {
      if (!typing || !this.grouping) {
        this.past.push(this.current);
        if (this.past.length > maxEdits) this.past.shift();
      }
      this.future = [];
      this.grouping = typing;
    }
    this.current = next;
  }

  move(direction: 'undo' | 'redo'): ProjectSnapshot {
    this.endGroup();
    const [from, to] =
      direction === 'undo'
        ? [this.past, this.future]
        : [this.future, this.past];
    const next = from.pop();
    if (next) {
      to.push(this.current);
      this.current = next;
    }
    return this.current;
  }
}
