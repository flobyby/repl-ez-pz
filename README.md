# Strudel Composition Library

## Goal

Build a small TypeScript library on top of Strudel for **musical composition**, not audio synthesis.

Strudel remains responsible for sound generation and playback. The library should provide higher-level abstractions for composing songs.

## Compose with an AI agent

Download [SKILL.md](public/skills/repl-ez-pz-song/SKILL.md) or find it in
**Show code and JSON → Edit project JSON**. Give the file to your agent
along with a music request. For example, try “Use this skill to make a
16-bar bossa nova in D minor at 104 BPM with guitar, bass and a piano
melody. Return an importable JSON file.” Open the result with **Import JSON**.

## Composition studio

Run `npm run dev` and open the URL printed by Vite (usually
`http://localhost:5173/`). The home page pairs a visual chord composer with
code, and an **Explore examples** browser with search, categories, source files,
and shared playback controls. The existing sound/drum libraries and tour remain
available from the header.

In **Compose**, choose a key, scale, instrument, tempo, voicing, spacing, and
chords. Choose a root letter, accidental and chord type in each row. For
B♭maj9, select **B**, **♭** and **maj9**. Toggle **Roman numerals** to edit
scale degrees directly. Changing the key transposes the progression.
**Edit project JSON** provides an editable in-browser project definition: apply
it to update the controls, or reset an unapplied draft. Playback uses a snapshot;
changes take effect on the next Play. Incomplete 4/4 bars end with a rest.

**Save project** adds the open song to your browser library. Once saved,
**Update saved project** updates that song; renaming it keeps the same saved
entry. **Save as copy** creates a separate entry. The picker lists names and
save dates; **Open selected** loads a song, and **New project** starts a fresh
composition. Switching, starting new, or importing asks before discarding
unsaved controls or a JSON draft. **Delete selected** removes only that saved
entry, with confirmation; an open composition remains available to save/export.

The library holds up to 50 songs in local browser storage. Your old single-slot
save migrates into the library automatically; the original slot is retained as
a backup. A new library is authoritative, so deleting the migrated entry does
not bring it back. Storage errors are reported without replacing existing data.
Saving is explicit; there is no cloud sync or automatic project opening.
**Export JSON / Import JSON** transfers one portable song between browsers.
Imported songs become unsaved projects and cannot overwrite the previously
open library entry. Imports are validated before replacing the composition.
Version-12 projects store an ordered playlist and a library of
1–16 reusable sections, each with 1–8 pitched tracks. Drum patterns live in a separate library.
Version-1/2/3 files and browser saves migrate into a single section, preserving
the original musical recipe; version-1 projects receive disabled drums.
Version-4 sections migrate with sustained notes in each pitched track;
version-5 rhythm patterns are preserved. Older tracks receive an inactive
default melody. Version-6 melodies migrate with equal length weights; older melodies
migrate with ties disabled.

The studio opens with **Lemon Afterglow**, a 44-bar song at 108 BPM. Press
**Play song** to hear it or **New project** to start with four chords.
Opening the demo leaves your saved projects untouched.

In the section editor, check **Individual note lengths** to choose a duration
for each chord. A half note, a quarter and two eighths fill one 4/4 bar.
The section grows with the sum of the durations. A rest completes the last
bar when needed. Uncheck the box to use **Beats per chord** again. Your
individual lengths stay saved. See `exampleChordLengths` in `src/composer/example.ts`.

Use **+ Rest** to append silence. Drag a tile to its new position or use
its arrows to move it earlier or later. Each duration moves with its tile.
The slot counts toward the 16-step limit and uses the same duration controls
as a chord. Chords and bass pause while independent melodies and drums continue.
Remove it with **×**. See `exampleChordRest` in `src/composer/example.ts`.

Create a section, then open its **Instruments** panel to add bass or melody.
Use **Play instrument** to hear the selected part alone, including unsaved edits.
You can also press **Listen** in the instrument library. Replay after editing.

Drag a section into the playlist or press **+** to append it with the selected
drums. Creating a section leaves the playlist unchanged. Add as many rows as
you need and use the cell menus or drag clips into place.

- A **section** row plays the section’s pitched instruments together.
- An **instrument** row plays one part from a section. Use several rows to
  layer parts from different sections.
- A **drums** row plays only reusable patterns. Section previews omit drums.
  Use **New pattern** to make a variation and **Play drums** to preview it.

Click a track name to rename its row. Clearing the name restores the default label.
Track names stay with the row when clips change. Editing a source updates every use. Use **M** to mute a row and **S** to solo it.
Each column lasts as long as its longest pitched clip, or one bar without
pitched clips. Shorter parts loop. Use **−/+** to repeat the column 1–16
times and drag its header to move all its clips together. Older projects
retain their song order and repeats on import.

**Play whole song** loops by default. Switch **Loop** off before playing to
play once, or during playback to finish the current pass. Switch it back on
before the end to keep playing. The toggle applies only to studio song playback. **Play section**
loops the selected phrase once per cycle, ignoring its song repeat count.
All sections use **Song tempo**. Tracks restart at section boundaries.
Correct invalid settings before switching parts. `exampleSongProject` in
`src/composer/example.ts` and the **Composition studio: verse and chorus**
example show a verse played twice followed by a shorter chorus.

The section dialog’s **Tracklist** controls let you select, rename, duplicate, or remove a
part. **Add bass** starts a root-note bass part; you can change its instrument
or voicing to make another chord part. Each track has its own instrument,
octave, voicing, spacing, volume, and mute. Within each section, pitched tracks follow the same
key, scale, chord degrees, and chord timing, including any final padding
rest. Mute retains the track for editing and saving. Correct invalid settings
before switching tracks. `exampleBandProject` in `src/composer/example.ts`
demonstrates piano, bass, and drums together.

Each pitched track also has **Steps per chord** (1–16) and note/rest buttons.
The chord duration is divided equally between those steps. An active step
retriggers the track's chord or bass root; an inactive step is a rest of the
same length. The pattern repeats for each chord, and the final bar-padding rest
is unchanged. **Sustain** uses one held note/chord, **Four pulses** plays four
equal notes, and **Offbeats** rests on steps 1 and 3 and plays steps 2 and 4.
Changing the step count starts with all steps active. Patterns are independent
for each track and section and remain editable when muted. All-rest patterns
are allowed. Save/load, portable JSON, and generated TypeScript include rhythms;
`exampleRhythmProject` in `src/composer/example.ts` pairs sustained piano with
offbeat bass. Per-chord rhythm variations remain future work.

**Add melody** creates a pitched part with **Melody · own notes** voicing.
Its editor lets you choose notes, octaves 2–6, and rests, with 1–32 steps. The
steps by default share the section's chord phrase in proportion to their **Length ×**
weights, independently of chord boundaries. A weight of 2 lasts twice as long
as 1. Weights range from 0.25 to 16; the entire phrase stays aligned with the
chords. The usual bar-padding rest completes the section. Adding/removing
steps or changing weights redistributes their durations. All-rest melodies are allowed.
In the piano roll, enable **Note durations** to interpret weights as beats. Choose a step and a length, such as an eighth note (0.5 beats). Shorter parts end in silence and longer melodies extend the section.

Melody pitches are literal: changing the section key does not transpose them.
Flat notes in JSON normalize to canonical sharp spellings. Each track/section
keeps its own phrase; switching to chord/bass voicing retains it for later.
Chord rhythm, spacing, and root-octave controls are inactive in melody mode.
Instrument, volume, and mute still apply. Projects, browser saves, and generated
TypeScript include melody notes/rests. See `exampleMelodyProject` in
`src/composer/example.ts`. See `exampleWeightedMelodyProject` for mixed note/rest lengths. The piano roll shows weighted steps across the phrase, with pitch lanes from C2 to B6. Click a lane to change the step at that time, drag a note vertically to change pitch, or drag its right edge to resize (quarter-weight increments, 0.25–16). The bottom lane represents rests. Focus a note and use Up/Down for pitch, Left/Right for length, and Delete for a rest. The existing step controls remain available for precise edits and ties. Resizing redistributes phrase time; it does not change section length.

**Tie previous** joins a melody slot to the preceding identical note and octave.
A chain of tied slots produces one note event with their combined length,
without retriggering at the joins. Untied repeated notes remain separate
attacks. Ties cannot begin a phrase, cross a rest, change pitch/octave, or cross
a section/loop boundary. The control is disabled where a tie is unavailable;
note, octave, rest, and removal edits clear ties that no longer match. Invalid
JSON ties are rejected before replacing the open song. See
`exampleTiedMelodyProject` in `src/composer/example.ts`.

The **Drum patterns** panel provides a one-bar, four-voice drum grid (kick,
snare, hi-hat, rimshot). Toggle hits, choose a kit and volume, or use **Rock
preset / Clear hits**. There are 32 steps per 4/4 bar: eight steps per beat.
Save the pattern and place it in a drums row. Clear the cell to silence the
beat without deleting the pattern. The grid, JSON,
save/load, and generated TypeScript all share the same drum settings; presets
and clearing only replace hits. See `exampleDrumProject` in
`src/composer/example.ts`.

Open **Show code and JSON → Strudel REPL → Copy Strudel code** and paste
into [Strudel](https://strudel.cc/) to play the arrangement. This standalone
pattern loops independently of the studio playback toggle. The REPL uses
its own Roland drum banks, so samples can sound different.

Generated TypeScript uses the existing composition API and can be copied into a
repository-root `composition.ts` for integration into a browser entry point.
The editable panel currently accepts project JSON, not arbitrary TypeScript.
Both visual and JSON edits share the pure model in `src/composer/lib/project.ts`;
Strudel remains isolated in the playback adapter. See `src/composer/example.ts`.

## Main features

### Composition

- [x] Songs (section arrangements with shared timing)
- [x] Song selection page with a list of songs and a play control for each song
- [x] Tracks (named pitched parts with gain, mute, and simultaneous playback)
- [x] Scenes / sections (reusable track groups with song-bar lengths)
- [x] Song arrangement defined in advance
- [x] Tempo / musical timing (shared BPM, beats/bars, per-track meter overrides)
- [x] Reusable sections and pitched patterns (snapshot, repeat, transpose)
- [x] Sound library page to browse and play synths and samples

### Musical helpers

- [x] Chord library (major/minor/diminished triads and major/minor/dominant/half-diminished/diminished sevenths)
- [x] Chord progressions (major/natural-minor roots, explicit major/minor/diminished quality)
- [x] Voicings / inversions (explicit octaves, inversions, and open spacing)
- [x] Polyphony (simultaneous pitches and rests)
- [x] Optional short strum/delay between notes
- [x] Drum loop library and preview page (six 4/4 grooves and a 3/4 waltz)
- [x] Instrument helpers such as `bass()`, `guitar()`, `piano()`, etc.

Instrument helpers hide Strudel synth/effect details behind musical roles.

Example:

```ts
bass({ steps: bassNotes });
guitar({ steps: chordGroups });
piano({ steps: chordGroups });
```

rather than requiring users to configure `sawtooth`, `triangle`, filters, envelopes, etc. manually.

Helpers accept typed polyphony steps and the usual track options, with an optional
name and default gain of 0.3. Their instrument identity survives sections and
arrangements; timed ensembles can omit `sound` to use it. Explicit sound selectors
still override the preset. The initial bass, guitar, and piano sounds are synthesized
approximations using built-in oscillators, not acoustic samples; no optional packs
are installed. Pitches and octaves remain under the composer's control.
See `src/instruments/example.ts` and the **Instrument helpers** demo.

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

See [START.md](START.md) for Windows PowerShell and WSL setup, startup,
and switching between environments. Windows also has a `start.ps1` launcher;
WSL uses the npm commands below with Linux Node.js and npm.

Start Vite from the project root:

```sh
npm install
npm run dev
```

Open the local URL displayed by Vite, select a song, then click **Play** to
grant the browser audio permission. The chord progression is built with
`Chord.major`, `Chord.minor`, and `Chord.major7` from `src/chords/chord.ts`.

Click **Take a discovery tour** on the home page for an introduction to playback,
chords, tracks, shared timing, arrangements, and sound libraries. The tour opens
only on demand and never starts audio. Use Back/Next, Finish, Close tour, or Escape;
reopening starts from the beginning. Demo links close the tour and focus the
relevant song. Tour content is in `src/discovery/example.ts`, with navigation
logic in `src/discovery/lib/` and the dialog in `src/discovery/tour.ts`.

## Adding a song

The degree progression example lives in `src/progressions/example.ts`, with
pure functions in `src/progressions/lib/` and a playable song in
`src/songs/degree-progression.ts`:

```ts
createProgression('C', ['I', 'V', 'IV', 'vi']); // C, G, F, Am
createProgression('G', ['I', 'V', 'IV', 'vi']); // G, D, C, Em
```

By default, roots follow the major scale. Uppercase degrees select major chords and
lowercase degrees select minor chords; `VI` and `vi` have different qualities.
Pass `{ mode: 'minor' }` as the third argument for natural-minor roots (the default
is `{ mode: 'major' }`). Chord quality still follows the degree: `v` is minor and
`V` is major in either mode. A lowercase degree followed by `°` selects a diminished
triad, also available directly as `Chord.diminished(root)`.

```ts
createProgression('A', ['i', 'iv', 'ii°', 'V', 'i'], { mode: 'minor' });
// Am, Dm, B diminished, E major, Am
createProgression('C', ['I', 'vii°', 'I']); // C, B diminished, C
```

Selecting minor changes the scale roots, not the quality rules. See the **Minor-key
progression** demo and `src/progressions/example.ts`.

Two additional root scales are available: `{ mode: 'harmonicMinor' }` raises the
natural-minor seventh, and `{ mode: 'melodicMinor' }` raises both the sixth and
seventh. Melodic minor always uses its ascending form, even when degrees descend;
choose `{ mode: 'minor' }` explicitly for natural-minor roots.

```ts
createProgression('A', ['i', 'VI', 'vii°', 'i'], { mode: 'harmonicMinor' });
// Am, F major, G# diminished, Am
createProgression('A', ['i', 'VI', 'vii°', 'i'], { mode: 'melodicMinor' });
// Am, F# major, G# diminished, Am (qualities are explicit)
```

These options select roots rather than deriving diatonic chord qualities. Single
`b`/`#` alterations apply to the chosen scale. The **Minor scales: natural,
harmonic, melodic** demo compares all three minor modes on piano.

Prefix any degree with `b` or `#` to lower or raise its scale root by one semitone.
Quality is unchanged: `bII` is major, `bii` minor, and `#iv°` diminished.
Alterations apply relative to the selected major or natural-minor scale, so in
A minor `VII` has root G and `#VII` has root G-sharp. Only one prefix is supported.

```ts
createProgression('C', ['I', 'bVII', 'bVI', 'IV']); // C, A# (B-flat), G# (A-flat), F
createProgression('A', ['i', '#vii°', 'i'], { mode: 'minor' }); // Am, G# diminished, Am
```

The **Altered scale degrees** demo plays the borrowed-chord example with automatic
voice leading. Flat degree notation is supported; output notes still use the
existing sharp-only spelling, so a B-flat chord is represented with root `A#`.

### Flat roots and tonics

All chord factories and `createProgression()` accept typed flat pitch classes:
`Ab`, `Bb`, `Cb`, `Db`, `Eb`, `Fb`, and `Gb`, alongside existing natural/sharp
names. They normalize inputs to canonical `Note` values; chord roots, notes,
voicings, and playback still use natural/sharp spellings.

```ts
Chord.major('Bb'); // root A#, notes A# D F
createProgression('Bb', ['ii7', 'V7', 'Imaj7']); // Cm7, F7, A#maj7
polyphony([{ note: normalizeNote('Eb'), octave: 4 }]); // D#4
```

`NoteInput` is the accepted input union; `FlatNote` lists the seven flat aliases,
and `Note` remains the canonical 12 pitch classes. Exported `normalizeNote()`
converts a pitch class only: it does not interpret a written octave. When using
`Cb`/`Fb` with custom pitches, assign the octave for the normalized B/E pitch.
Double flats, lowercase input names, and additional enharmonic sharps such as
`E#`/`B#` are outside this version; unsupported runtime inputs throw `RangeError`.
See `src/notes/example.ts` and **Flat-key inputs: B-flat ii–V–I**.

### Seventh-chord progressions

Use `Chord.minor7(root)` and `Chord.dominant7(root)` alongside `Chord.major7(root)`
for four-note harmony. In degree progressions, a lowercase degree followed by `7`
selects minor seventh, uppercase followed by `7` selects dominant seventh, and
uppercase followed by `maj7` selects major seventh. Quality stays explicit in
every scale mode. Lowercase degrees followed by `ø7` select half-diminished
sevenths, while `°7` selects fully diminished sevenths. An unsuffixed `°` remains
a three-note diminished triad.

```ts
createProgression('C', ['ii7', 'V7', 'Imaj7']); // Dm7, G7, Cmaj7
createProgression('C', ['bVII7', 'Imaj7']); // A#7 (B-flat7), Cmaj7
Chord.minor7('D'); // D F A C
Chord.dominant7('G'); // G B D F
```

Single `b`/`#` alterations work with seventh and ninth suffixes. Try
`ii9`, `V9`, `Imaj9` for minor, dominant and major ninth chords. Each includes
the seventh and ninth. The studio supports mixed chord sizes with smooth voicing. The **Seventh chords: ii–V–I** demo compares
closed and drop-2 piano voicings for Dm7–G7–Cmaj7–Cmaj7 with global loop optimization.
See `src/progressions/example.ts`.

For minor-key harmony, use `Chord.halfDiminished7(root)` (intervals 0, 3, 6, 10)
or `Chord.diminished7(root)` (0, 3, 6, 9). Both have four voices, so they can share
automatic voice leading with other seventh chords. Single degree alterations
also apply to these suffixes.

```ts
createProgression('A', ['iiø7', 'V7', 'i7', 'vii°7'], {
  mode: 'harmonicMinor',
});
// B half-diminished7, E7, Am7, G# diminished7
Chord.halfDiminished7('B'); // B D F A
Chord.diminished7('B'); // B D F G# (sharp-only enharmonic spelling)
```

The **Diminished sevenths: minor harmony** demo plays this progression on piano
with drop-2 spacing and global loop-aware voice leading at 100 BPM.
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
an octave. Optional `spacing: 'drop2'` then lowers the second-highest voice one
octave; `octaveOffsets` finally shifts individual voices, and results are sorted
from low to high. An offset is required for every voice when provided. Inversions
range from zero to the chord's note count minus one. Polyphony can also accept
custom pitches, including doubled notes; an empty group is a rest. Strudel
serialization is separate in `src/polyphony/strudel.ts`. Each example group lasts
one cycle.

```ts
voiceChord(Chord.major('C'), { spacing: 'drop2' }); // E3, C4, G4
voiceChord(Chord.major7('C'), { spacing: 'drop2' }); // G3, C4, E4, B4
```

Spacing defaults to `'closed'`. Drop-2 preserves every chord tone and its chosen
inversion before lowering the voice; results may extend below the root octave.
See `src/voicings/example.ts` and the **Open voicings: drop-2** comparison demo.

### Automatic voice leading

`voiceLead(chords, options)` chooses inversions and octaves that minimize
the sum of semitone movements between ascending voices at each transition.

```ts
const chords = createProgression('C', ['I', 'V', 'vi', 'IV']);
const groups = voiceLead(chords).map(polyphony);
const part = piano({ steps: groups });
// C4 E4 G4 → B3 D4 G4 → C4 E4 A4 → C4 F4 A4
```

The inclusive range defaults to C3–B5; configure it with `minPitch` and `maxPitch`
(each a `{ note, octave }` pitch). `octave` defaults to 4 and sets the preferred
root position of the first chord. If that position does not fit, the nearest
valid candidate is chosen. Ranges must span at most 10 octaves. By default,
`voiceLead` requires equal chord sizes. Set `allowMixedSizes: true` to match
voices in pitch order while allowing extra notes to enter or leave.
Empty input returns an empty sequence; impossible ranges throw `RangeError`.
The default `strategy: 'greedy'` makes local choices. Use `strategy: 'global'` to
minimize total movement across the entire progression; add `loop: true` to include
the transition from the last chord back to the first. Loop optimization requires
the global strategy. Both strategies anchor the first chord to the candidate
nearest its preferred root position, so global optimization is relative to that
fixed opening voicing.

```ts
const groups = voiceLead(chords, { strategy: 'global', loop: true }).map(
  polyphony,
);
```

Equal-cost choices use candidate order: lower root octave, then lower inversion.
Pass `spacing: 'drop2'` to search drop-2 inversions instead of closed ones; it
works with either strategy and loop optimization. Pitch bounds apply after the
voice is lowered, so a narrow range may not contain a valid drop-2 voicing. The
helper does not mix spacing styles within a phrase or enforce counterpoint rules.

See `src/voice-leading/example.ts` and the **Automatic voice leading** song for
a piano comparison: four bars in root position followed by four bars using the
helper. The pure helper uses the existing playback adapters without audio imports.
The **Voice leading: smoother loops** demo compares two repetitions of C–D–C
with greedy choices against two repetitions optimized across the loop boundary.

## Strumming

Set `strum: strum(beats(1 / 8), 'ascending')` on a track or instrument helper to
stagger chord voices by one eighth of a quarter-note beat. Use `'descending'`
to reverse the pitch order. `strum()` defaults to ascending with a 1/16-beat gap.
Spacing can use `beats()` or `bars()`; bar spacing follows the track's meter.

```ts
const part = guitar({
  steps: chordGroups,
  strum: strum(beats(1 / 8), 'descending'),
});
```

Strumming requires timed playback (a timed ensemble, section, or arrangement).
Every voice must start before its step ends; oversized strums are rejected.
Note gates end at the step boundary, although sound release tails may continue.
Rests remain silent and single notes start immediately. The **Chord strumming**
demo and `src/strumming/example.ts` compare ascending and descending chords.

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
Timed ensembles also support drum tracks through `createDrumTrack`.

### Variable step durations

Use `timedStep(group, duration)` to give a note, chord, or rest its own length.
Ordinary polyphony groups inherit the track's `stepDuration` (default: one bar).
Overrides require timed playback; the legacy cycle-based adapter rejects them.

```ts
const melody = piano({
  stepDuration: beats(0.5),
  steps: [
    polyphony([{ note: 'C', octave: 4 }]), // Half a beat.
    timedStep(polyphony([]), beats(1)), // One-beat rest.
    timedStep(polyphony([{ note: 'G', octave: 4 }]), beats(2)),
  ],
});
trackDurationInBeats(melody, createTiming()); // 3.5
```

Beat durations count quarter notes; bar durations follow the track's meter.
All durations must be finite and positive. Strums must fit each individual step.
The loop length is the sum of all step lengths, including rests; sections still
restart the track at their own boundaries. The **Variable note durations** demo
and `src/tracks/example.ts` provide a four-beat phrase.

## Reusable patterns

`createPattern(steps)` captures a pitched phrase independently of its instrument.
Use `repeatPattern(pattern, count)` to repeat it and `transposePattern(pattern,
semitones)` to shift every voice. Pass the result's `steps` to any pitched track
or instrument helper; existing sections and arrangements provide larger-scale reuse.

```ts
const phrase = createPattern([
  timedStep(polyphony([{ note: 'C', octave: 4 }]), beats(1)),
  timedStep(polyphony([]), beats(1)),
  timedStep(polyphony([{ note: 'G', octave: 4 }]), beats(2)),
]);
const part = piano({
  steps: repeatPattern(transposePattern(phrase, 7), 2).steps,
});
```

Each operation copies pitches and duration overrides. Rests, doubled voices, and
step ordering are preserved; transposition crosses octave boundaries and uses
sharp spellings. Transpositions must be safe integer semitones; repeat counts
must be positive safe integers. Empty patterns are supported. Steps without an
explicit duration inherit their destination track's default, while bar durations
follow that track's meter. Patterns do not carry sound, gain, meter, or strumming.
Drum-pattern transformations are outside this initial pitched-pattern API.
See `src/patterns/example.ts` and the **Reusable patterns** demo.

### Pattern variations

`reversePattern(pattern)` reverses step order, keeping each note/chord/rest with
its duration and preserving simultaneous voice order. `stretchPattern(pattern,
factor, defaultDuration?)` multiplies every step duration: 2 doubles the phrase
length, while 0.5 halves it. It copies pitches without changing them.

```ts
const backwards = reversePattern(phrase);
const slowerPhrase = stretchPattern(phrase, 2);
const fasterPhrase = stretchPattern(phrase, 0.5, beats(1));
```

Stretch factors must be finite and positive. Steps with explicit durations keep
their beat/bar units. Steps without durations use the supplied `defaultDuration`
(default one bar) and become explicit timed steps. Pass the destination track's
default when it differs; stretched steps then keep their durations even if the
track's default changes. Bar durations still follow the destination meter. These
timed steps require timed playback; a track's strum must still fit each step.
Empty patterns work, and durations that overflow or underflow are rejected.
The **Pattern variations: reverse and stretch** demo compares the original
one-bar piano phrase, its reversal, and a two-bar stretch at 100 BPM.

## Sections

`createSection()` groups pitched and drum tracks into a reusable section.
Its positive whole-number `bars` length uses the parent song's time signature,
even when individual tracks have meter overrides. Empty sections represent silence.

```ts
const verse = createSection({
  name: 'Verse',
  bars: 8,
  tracks: [chordTrack, bassTrack],
  drums: [drumTrack],
});
sectionDurationInBeats(verse, createTiming(100, timeSignature(4))); // 32
```

The pure model lives in `src/sections/lib/`, with tests in `tests/sections/`
and `src/sections/example.ts` examples. `playSection()` in `src/sections/strudel.ts`
previews a repeating section. Track patterns repeat within its length and restart
from their beginning at each section boundary. Events beyond the boundary are
discarded; existing sound release tails may remain audible. Sound selection is an
optional `(track) => TrackSound` callback, defaulting to triangle.

The home page includes **Sections: verse** and **Sections: polymeter boundary**.
The latter resets a 7/4 drum part every two 4/4 bars (eight beats).

## Song arrangements

`createArrangement()` sequences reusable sections with optional positive whole-number
repeat counts and one shared timing. Each occurrence restarts its tracks, including
polymeter parts. Empty sections provide timed breaks; the arrangement itself must
contain at least one section.

```ts
const arrangement = createArrangement(
  [{ section: intro }, { section: verse, repeat: 2 }, { section: chorus }],
  createTiming(100),
);
arrangementDurationInBeats(arrangement);
// In the playback adapter:
await playArrangement(arrangement);
// Or play through once and stop automatically:
await playArrangement(arrangement, undefined, { mode: 'once' });
```

The pure model is in `src/arrangements/lib/`, with `src/arrangements/example.ts`
and tests in `tests/arrangements/`. `playArrangement()` and `toStrudelArrangement()`
live in `src/arrangements/strudel.ts` and accept the same optional sound selector
as sections. Looping remains the default; pass `{ mode: 'once' }` as the third
argument to play exactly one arrangement, including repeats and silent breaks.
One-shot patterns exclude later loops, and playback stops using the audio clock,
so delayed browser timers cannot trigger another loop. Release tails can ring out.
`playArrangement()` resolves when playback starts; optional `onEnded` runs on
natural completion, not manual Stop. An optional `signal` cancels pending loading
or active one-shot playback. The pure composition model is unchanged.
The **Song arrangements** demo plays a 15-bar intro, repeated verse, silent break,
and repeated polymeter section. The existing `Song` interface remains the demo
page's playback descriptor. **Song arrangements — play once** plays the same
15 bars once (36 seconds at 100 BPM) and shows a Finished status.

## Shared timing and polymeter

Pure timing helpers live in `src/timing/lib/`, with tests in `tests/timing/`
and examples in `src/timing/example.ts`. The **Shared timing**, **Polymeter:
4/4 against 7/4**, and **Polyrhythm: three against two** songs demonstrate playback.

```ts
const timing = createTiming(100, timeSignature(4));
const chords = createTrack({
  name: 'Chords',
  steps: [polyphony(voiceChord(Chord.major('C')))],
  stepDuration: bars(1), // Inherits 4/4: four quarter-note beats per step.
});
const drums = createDrumTrack({
  name: 'Drums',
  timeSignature: timeSignature(7),
  subdivisions: 1,
  hits: {
    kick: [0, 4],
    snare: [2, 6],
    hiHat: [0, 1, 2, 3, 4, 5, 6],
    rimshot: [],
  },
});
// In the Strudel playback adapter:
await playTimedEnsemble(
  {
    pitched: [{ track: chords, sound: 'triangle' }],
    drums: [drums],
  },
  timing,
);
```

`playTimedEnsemble` is exported from `src/timing/strudel.ts`. All tracks inherit
the ensemble meter unless `timeSignature` is specified. BPM always counts quarter
notes: 6/8 contains three quarter-note beats. `beats(2 / 3)` gives three notes over
two beats; `bars(1)` follows the individual track's meter. Each track has a default
step duration of one bar, with optional per-step overrides. A drum track defaults to one bar of grid hits;
set `bars` for a longer phrase. Hits outside that phrase are rejected. Drum presets' preview BPM does not override ensemble
tempo. The whole ensemble shares one playback clock, so 4/4 and 7/4 realign after
28 beats. Legacy `toStrudelTrack(track, sound)` keeps its cycle-based behavior;
pass timing or use the ensemble adapter for beat-based playback.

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

Each drum loop has its own kit selector: Original, 808, 909, or Acoustic.
Changing the active loop's kit restarts that loop with the new sound. The
selection is also a typed parameter, independent of rhythm data:

```ts
import { DrumKit, getDrumLoop } from './src/index.js';
import { playDrumLoop } from './src/drums/player.js';

await playDrumLoop(getDrumLoop('waltz'), DrumKit.Acoustic);
await playDrumLoop(getDrumLoop('trap'), DrumKit.TR808);
```

Kit identities live in `src/drums/lib/kits.ts`; sample mappings stay in the
Strudel adapter layer. The example song uses `DrumKit.TR808`. The 909 pack
loads on demand from the [Strudel sample collection](https://github.com/felixroos/dough-samples).
Acoustic uses Gretsch samples, with a soft snare in place of a dedicated rimshot.
Selections last until the page is reloaded.

## Multi-bar drum phrases

Set `bars` on `createDrumTrack()` to give a drum part a longer repeating phrase
(default: 1). Hit positions count grid slots from the start of the entire phrase.
At eight subdivisions per quarter note in 4/4, the second bar starts at slot 32.

```ts
const phrase = createDrumTrack({
  name: 'Groove and fill',
  bars: 2,
  subdivisions: 8,
  hits: {
    kick: [0, 16, 32, 48],
    snare: [8, 24, 40, 56, 58, 60, 62],
    hiHat: [],
    rimshot: [],
  },
});
drumTrackDurationInBeats(phrase, createTiming()); // 8
```

The track's explicit meter, or inherited ensemble meter, defines its bar length.
Whole-bar counts must be positive safe integers; each bar must contain an integral
number of grid slots. `drumTrackGridSize()` returns the total phrase grid, and
`drumTrackDurationInBeats()` includes silent bars. The entire phrase loops on the
shared clock. Sections still restart it at their boundaries and discard hits
beyond the section end. The **Multi-bar drums: groove and fill** demo plays a
two-bar 808 phrase twice within a four-bar section; see `src/drums/example.ts`.

## Drum pattern transformations

`rotateDrumTrack(track, slots, timing?)` shifts every voice by integer grid slots,
wrapping within its entire phrase grid. Positive shifts move hits later; negative shifts
move them earlier. `reverseDrumTrack(track, timing?)` mirrors the grid: slot zero
becomes the last slot, and the last slot becomes zero. Reversal transforms hit
positions; it does not reverse audio samples.

```ts
const shifted = rotateDrumTrack(drums, 8, createTiming(100));
const reversed = reverseDrumTrack(drums, createTiming(100));
```

With eight subdivisions per quarter note, eight slots equal one beat. Both helpers
preserve kit, gain, mute state, subdivisions, name, and meter override; they copy
and sort hit arrays. The optional timing defaults to 120 BPM in 4/4 and supplies
the inherited meter; a track's explicit meter takes precedence. Pass the same
timing you will use for playback when the track inherits another meter. Inputs
with hits outside the resolved phrase or fractional per-bar grid sizes are rejected before
transformation. Shifts must be safe integers. Empty voices remain empty.

See `src/drums/example.ts` and the **Drum pattern transformations** demo for a
syncopated 808 groove, its one-beat rotation, and its grid reversal at 100 BPM.

## Individual sound previews

Open `/sound-library.html` from the Vite server to preview the configured
synthesizers and Dirt drum samples. The page also lists known packs that are
not installed, so no extra assets or dependencies are added until requested.

## Publish with GitHub Pages

The included GitHub Actions workflow builds the static site and deploys it to GitHub Pages after pushes to `main`. In the repository settings, open **Pages** and select **GitHub Actions** as the build and deployment source. The workflow sets Vite's base path from the repository name, so project pages can load their assets and navigate between the composer, sound library, and drum library.

The composition studio can export the current arrangement as a WAV file named after the project.
