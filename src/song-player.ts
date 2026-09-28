import type { Song } from './song.js';

type StopPlayback = () => Promise<void>;

/** Ensures that only one song is playing at a time. */
export class SongPlayer {
  private currentSong: Song | undefined;
  private playbackId = 0;
  private controller: AbortController | undefined;
  private started = false;

  constructor(
    private readonly stopPlayback: StopPlayback,
    private readonly onEnded?: (song: Song) => void,
  ) {}

  async play(song: Song): Promise<void> {
    await this.stop();

    const id = ++this.playbackId;
    this.controller = new AbortController();
    this.currentSong = song;
    try {
      await song.play({
        signal: this.controller.signal,
        onEnded: () => {
          if (id !== this.playbackId || this.currentSong !== song) return;
          this.currentSong = undefined;
          this.started = false;
          this.onEnded?.(song);
        },
      });
      if (id === this.playbackId && this.currentSong) this.started = true;
    } catch (error) {
      if (id === this.playbackId) this.currentSong = undefined;
      throw error;
    }
  }

  async stop(): Promise<void> {
    ++this.playbackId;
    this.controller?.abort();
    if (this.currentSong === undefined) {
      return;
    }

    if (this.started) await this.stopPlayback();
    this.started = false;
    this.currentSong = undefined;
  }
}
