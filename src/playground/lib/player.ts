import type { Song } from '../../song.js';
import { SongPlayer } from '../../song-player.js';

export interface PlaybackState {
  readonly phase:
    'idle' | 'loading' | 'playing' | 'stopping' | 'finished' | 'error';
  readonly id?: string;
  readonly title?: string;
  readonly error?: string;
}
/** Serializes UI actions while older demos are preparing browser audio. */
export class PlaygroundPlayer {
  private readonly player: SongPlayer;
  state: PlaybackState = { phase: 'idle' };
  constructor(
    stop: () => Promise<void>,
    private readonly changed: (state: PlaybackState) => void,
  ) {
    this.player = new SongPlayer(stop, (song) =>
      this.update({ phase: 'finished', id: this.state.id, title: song.title }),
    );
  }
  get busy(): boolean {
    return this.state.phase === 'loading' || this.state.phase === 'stopping';
  }
  private update(state: PlaybackState): void {
    this.state = state;
    this.changed(state);
  }
  async play(id: string, song: Song): Promise<void> {
    if (this.busy) return;
    this.update({ phase: 'loading', id, title: song.title });
    try {
      await this.player.play(song);
      if (this.state.phase === 'loading')
        this.update({ phase: 'playing', id, title: song.title });
    } catch (error) {
      this.update({
        phase: 'error',
        id,
        title: song.title,
        error: error instanceof Error ? error.message : 'Playback failed.',
      });
    }
  }
  async stop(): Promise<void> {
    if (this.busy) return;
    this.update({ ...this.state, phase: 'stopping' });
    try {
      await this.player.stop();
      this.update({ phase: 'idle' });
    } catch (error) {
      this.update({
        phase: 'error',
        error:
          error instanceof Error ? error.message : 'Unable to stop playback.',
      });
    }
  }
}
