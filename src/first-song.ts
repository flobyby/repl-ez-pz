import { initStrudel, note, s, samples, stack } from '@strudel/web';

/** Initializes Strudel and plays the first Vite-backed song. */
export async function playFirstSong(): Promise<void> {
  await initStrudel({
    prebake: () => samples('github:tidalcycles/dirt-samples'),
  });

  stack(
    s('bd ~ bd ~, ~ sd ~ sd').gain(0.9),
    s('hh*8').gain(0.35),
    note('<c4 e4 f4 g4>')
      .sound('sawtooth')
      .attack(0.02)
      .release(0.18)
      .lpf(1200)
      .gain(0.45),
  )
    .room(0.15)
    .play();
}
