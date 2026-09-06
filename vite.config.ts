import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        soundLibrary: fileURLToPath(
          new URL('./sound-library.html', import.meta.url),
        ),
      },
    },
  },
});
