export interface TourStep {
  readonly title: string;
  readonly description: string;
  readonly link: { readonly label: string; readonly href: string };
}

/** A tour is closed until start() is explicitly requested. */
export class DiscoveryTour {
  private position: number | null = null;
  readonly steps: readonly TourStep[];

  constructor(steps: readonly TourStep[]) {
    if (!steps.length)
      throw new RangeError('A tour must have at least one step.');
    this.steps = steps.map((step) => ({ ...step, link: { ...step.link } }));
  }

  get index(): number | null {
    return this.position;
  }
  get current(): TourStep | null {
    return this.position === null ? null : this.steps[this.position];
  }
  start(): void {
    this.position = 0;
  }
  close(): void {
    this.position = null;
  }
  back(): void {
    if (this.position !== null) this.position = Math.max(0, this.position - 1);
  }
  next(): void {
    if (this.position === null) return;
    if (this.position === this.steps.length - 1) this.close();
    else this.position += 1;
  }
}
