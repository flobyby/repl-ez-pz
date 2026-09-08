# Strudel Composition Library

## Goal

Build a small TypeScript library on top of Strudel for **musical composition**, not audio synthesis.

Strudel remains responsible for sound generation and playback. The library should provide higher-level abstractions for composing songs.

## Main features

### Composition

- [ ] Songs
- [x] Song selection page with a list of songs and a play control for each song
- [ ] Tracks
- [ ] Scenes / sections
- [ ] Song arrangement defined in advance
- [ ] Tempo / musical timing
- [ ] Reusable sections and patterns
- [x] Sound library page to browse and play synths and samples

### Musical helpers

- [ ] Chord library
- [x] Chord progressions (major-key degrees, explicit major/minor quality)
- [ ] Voicings / inversions
- [ ] Polyphony
- [ ] Optional short strum/delay between notes
- [ ] Drum loop library
- [ ] Instrument helpers such as `bass()`, `guitar()`, `piano()`, etc.

Instrument helpers should hide Strudel synth/effect details whenever possible.

Example:

```ts
bass('g2 ~ g2 d2');
guitar(chordProgression);
drums('dnb.basic');
```

rather than requiring users to configure `sawtooth`, `triangle`, filters, envelopes, etc. manually.

## Architecture principles

- TypeScript
- Strong typing
- Avoid magic strings where practical
- Composition logic should be independent from Strudel's audio implementation as much as possible
- Keep Strudel integration thin
- Build incrementally: one feature at a time
- Every significant feature should have unit tests before moving on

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

- TypeScript
- Vitest
- ESLint
- Prettier

Then implement the smallest possible `Chord` abstraction and its unit tests.

Example target:

```ts
const chord = Chord.major('G');

expect(chord.notes).toEqual(['G', 'B', 'D']);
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

## Running the demos

Start Vite from the project root:

```sh
npm install
npm run dev
```

Open the local URL displayed by Vite, select a song, then click **Play** to
grant the browser audio permission. The chord progression is built with
`Chord.major`, `Chord.minor`, and `Chord.major7` from `src/chords/chord.ts`.

## Adding a song

The degree progression example lives in `src/progressions/example.ts`, with
pure functions in `src/progressions/lib/` and a playable song in
`src/songs/degree-progression.ts`:

```ts
createProgression('C', ['I', 'V', 'IV', 'vi']); // C, G, F, Am
createProgression('G', ['I', 'V', 'IV', 'vi']); // G, D, C, Em
```

Roots follow the major scale. Uppercase degrees select major chords and
lowercase degrees select minor chords; `VI` and `vi` have different qualities.
Minor keys, diminished chords, and altered degrees are not yet supported.
Notes use sharp-only enharmonic spelling. The example plays one chord per cycle.

Create a TypeScript file in `src/songs/` that default-exports a `Song`. Vite
automatically discovers these files and lists them on the home page. Keep the
song description in this module and lazy-load Strudel in `play()`.

## Sound library

Open `/sound-library.html` from the Vite server to preview the configured
synthesizers and Dirt drum samples. The page also lists known packs that are
not installed, so no extra assets or dependencies are added until requested.
