import type { Song } from './song.js';

type StopPlayback = () => Promise<void>;

/** Ensures that only one song is playing at a time. */
export class SongPlayer {
  private currentSong: Song | undefined;

  constructor(private readonly stopPlayback: StopPlayback) {}

  async play(song: Song): Promise<void> {
    await this.stop();

    await song.play();
    this.currentSong = song;
  }

  async stop(): Promise<void> {
    if (this.currentSong === undefined) {
      return;
    }

    await this.stopPlayback();
    this.currentSong = undefined;
  }
}
