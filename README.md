# Strudel VS

This folder is intended for the **Strudel VS** extension for VS Code.

Open `src/first-song.strudel`, then:

- `Ctrl` + `Enter`: play the file or current selection.
- `Ctrl` + `Shift` + `Enter`: play only the current selection.
- `Ctrl` + `.`: stop all sounds.

`.strudel` files are self-contained: no Vite server or `npm install` is
needed. The first playback may ask for audio permission and download the
extension's sounds.

# Strudel Composition Library

## Goal

Build a small TypeScript library on top of Strudel for **musical composition**, not audio synthesis.

Strudel remains responsible for sound generation and playback. The library should provide higher-level abstractions for composing songs.

## Main features

### Composition

* Songs
* Tracks
* Scenes / sections
* Song arrangement defined in advance
* Tempo / musical timing
* Reusable sections and patterns

### Musical helpers

* Chord library
* Chord progressions
* Voicings / inversions
* Polyphony
* Optional short strum/delay between notes
* Drum loop library
* Instrument helpers such as `bass()`, `guitar()`, `piano()`, etc.

Instrument helpers should hide Strudel synth/effect details whenever possible.

Example:

```ts
bass("g2 ~ g2 d2")
guitar(chordProgression)
drums("dnb.basic")
```

rather than requiring users to configure `sawtooth`, `triangle`, filters, envelopes, etc. manually.

## Architecture principles

* TypeScript
* Strong typing
* Avoid magic strings where practical
* Composition logic should be independent from Strudel's audio implementation as much as possible
* Keep Strudel integration thin
* Build incrementally: one feature at a time
* Every significant feature should have unit tests before moving on

## Testing

Use Vitest for unit tests.

Tests should primarily cover pure composition logic without requiring audio playback.

## Initial architecture

```text
src/
├── chords/
├── drums/
├── instruments/
├── composition/
├── core/
└── index.ts

tests/
```

Do not implement the whole architecture yet.

## First milestone

Set up the TypeScript project with:

* TypeScript
* Vitest
* ESLint
* Prettier

Then implement the smallest possible `Chord` abstraction and its unit tests.

Example target:

```ts
const chord = Chord.major("G")

expect(chord.notes).toEqual(["G", "B", "D"])
```

Do not add Song, Track, Scene, Mixer, Arrangement, or instrument abstractions until the first bricks are working and tested.

## Development

The TypeScript composition library uses Node.js and its development
dependencies:

```sh
npm install
npm test
npm run check
npm run lint
```
