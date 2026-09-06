/** A playable song exposed on the Vite home page. */
export interface Song {
  readonly title: string;
  readonly description: string;
  play(): Promise<void>;
}
