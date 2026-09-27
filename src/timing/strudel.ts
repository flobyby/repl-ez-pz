import { initStrudel, samples, s, stack } from '@strudel/web';
import { DrumKit } from '../drums/lib/kits.js';
import { drumMachineSamplesSource } from '../drums/kit-samples.js';
import { toStrudelDrumGrid } from '../drums/strudel.js';
import { dirtSamplesSource } from '../sounds/catalog.js';
import { drumTrackGridSize, type DrumTrack } from '../tracks/lib/drum-track.js';
import { validateTrackTiming, type Track } from '../tracks/lib/track.js';
import { toStrudelTrack, type TrackSound } from '../tracks/strudel.js';
import { beatsPerBar, createTiming, type Timing } from './lib/timing.js';

export interface TimedParts {
  readonly pitched: readonly {
    readonly track: Track;
    readonly sound?: TrackSound;
  }[];
  readonly drums: readonly DrumTrack[];
}

/** All parts share one cycle per quarter note; meters affect bar lengths only. */
export function toStrudelEnsemble(parts: TimedParts, timing: Timing) {
  createTiming(timing.bpm, timing.timeSignature);
  const pitched = parts.pitched.map(({ track, sound }) =>
    toStrudelTrack(track, sound, timing),
  );
  const drums = parts.drums.map((track) => {
    const gridSize = drumTrackGridSize(track, timing);
    return s(
      track.muted ? '~' : toStrudelDrumGrid(track.hits, gridSize, track.kit),
    )
      .slow(beatsPerBar(track.timeSignature ?? timing.timeSignature))
      .gain(track.gain);
  });
  return stack(...pitched, ...drums).cps(timing.bpm / 60);
}

/** Initializes required samples, then starts all parts on the same clock. */
export async function playTimedEnsemble(
  parts: TimedParts,
  timing: Timing,
): Promise<void> {
  // Validate before loading audio or samples.
  createTiming(timing.bpm, timing.timeSignature);
  for (const track of parts.drums) drumTrackGridSize(track, timing);
  for (const { track } of parts.pitched) validateTrackTiming(track, timing);
  await initializeTimedAudio(parts);
  toStrudelEnsemble(parts, timing).play();
}

/** Shared sample initialization for ensemble and section playback. */
export async function initializeTimedAudio(parts: TimedParts): Promise<void> {
  await initStrudel({
    prebake: () =>
      Promise.all([
        ...(parts.drums.length ? [samples(dirtSamplesSource)] : []),
        ...(parts.drums.some((track) => track.kit === DrumKit.TR909)
          ? [samples(drumMachineSamplesSource)]
          : []),
      ]),
  });
}
