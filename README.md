# My Strudel

This folder is intended for the **Strudel VS** extension for VS Code.

Open `src/first-song.strudel`, then:

- `Ctrl` + `Enter`: play the file or current selection.
- `Ctrl` + `Shift` + `Enter`: play only the current selection.
- `Ctrl` + `.`: stop all sounds.

`.strudel` files are self-contained: no Vite server or `npm install` is
needed. The first playback may ask for audio permission and download the
extension's sounds.
