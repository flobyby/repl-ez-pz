import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS
    ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1]}/`
    : '/',
  build: {
    rollupOptions: {
      input: {
        drumLibrary: fileURLToPath(
          new URL('./drum-library.html', import.meta.url),
        ),
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        soundLibrary: fileURLToPath(
          new URL('./sound-library.html', import.meta.url),
        ),
      },
    },
  },
});
