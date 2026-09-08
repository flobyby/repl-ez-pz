# Strudel Composition Library

## Goal

Build a small TypeScript library on top of Strudel for **musical composition**, not audio synthesis.

Strudel remains responsible for sound generation and playback. The library should provide higher-level abstractions for composing songs.

## Main features

### Composition

- [ ] Songs
- [x] Song selection page with a list of songs and a play control for each song
- [x] Tracks (named pitched parts with gain, mute, and simultaneous playback)
- [ ] Scenes / sections
- [ ] Song arrangement defined in advance
- [ ] Tempo / musical timing
- [ ] Reusable sections and patterns
- [x] Sound library page to browse and play synths and samples

### Musical helpers

- [x] Chord library (major, minor, and major seventh chords)
- [x] Chord progressions (major-key degrees, explicit major/minor quality)
- [x] Voicings / inversions (explicit octaves, inversions, and open spacing)
- [x] Polyphony (simultaneous pitches and rests)
- [ ] Optional short strum/delay between notes
- [x] Drum loop library and preview page (six 4/4 grooves and a 3/4 waltz)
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

## Voicings and polyphony

Pure functions live in `src/voicings/lib/` and `src/polyphony/lib/`, with
`example.ts` in each feature folder and unit tests in the matching `tests/` folders.
The home page includes **Voicings and inversions** and **Polyphony** example songs.

```ts
const chord = Chord.major('C');
voiceChord(chord); // C4, E4, G4
voiceChord(chord, { inversion: 1 }); // E4, G4, C5
voiceChord(chord, { octave: 3, octaveOffsets: [0, 1, 0] }); // C3, G3, E4
const together = polyphony(voiceChord(chord));
```

`octave` sets the root octave before inversion. Inversion moves bottom notes up
an octave; `octaveOffsets` then shifts individual voices, and results are sorted
from low to high. An offset is required for every voice when provided. Inversions
range from zero to the chord's note count minus one. Polyphony can also accept
custom pitches, including doubled notes; an empty group is a rest. Strudel
serialization is separate in `src/polyphony/strudel.ts`. Each example group lasts
one cycle. Automatic voice leading and strumming are not included.

## Tracks

Track functions live in `src/tracks/lib/`, with tests in `tests/tracks/` and
an example in `src/tracks/example.ts`. Select **Tracks** on the home page to
hear a chord part and bass part together.

```ts
const chords = createTrack({
  name: 'Chords',
  steps: createProgression('C', ['I', 'V', 'IV', 'vi']).map((chord) =>
    polyphony(voiceChord(chord)),
  ),
  gain: 0.25,
});
```

Each step contains simultaneous pitches or a rest (`polyphony([])`). Tracks
copy their input steps and default to gain 1 and `muted: false`; gain ranges
from 0 to 1. The Strudel adapter in `src/tracks/strudel.ts` assigns a sound to
each track, and the example song stacks the resulting patterns for playback.
Each step lasts one cycle; tracks loop independently at their own lengths.
This initial version supports pitched parts. Drum/sample tracks, variable
durations, and section arrangements remain future work.

## Sound library

Open `/drum-library.html` to preview Rock Simple, Rock Syncop, Rock Four on the
floor, Reggae, Reggae One Drop, Trap drums, and Waltz, grouped by meter. Each
loop repeats one bar at its displayed quarter-note BPM. Stop cancels playback
and pending previews. Samples download on first playback.

Pure drum data and lookup functions live in `src/drums/lib/`, with tests in
`tests/drums/`, an `src/drums/example.ts` example, and a **Drum loop example**
song on the home page. Use `getDrumLoop('rock.simple')` to select a typed preset.
Hits use zero-based 32nd-note positions: eight steps per beat, 32 per 4/4 bar,
24 per 3/4 bar. These are starting grooves; the trap preset includes straight
32nd-note rolls, and the reggae presets use straight offbeat hats.

## Sound previews

Open `/sound-library.html` from the Vite server to preview the configured
synthesizers and Dirt drum samples. The page also lists known packs that are
not installed, so no extra assets or dependencies are added until requested.
