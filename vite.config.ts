import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        chords: fileURLToPath(new URL('./index.html', import.meta.url)),
        firstSong: fileURLToPath(new URL('./first-song.html', import.meta.url)),
      },
    },
  },
});
