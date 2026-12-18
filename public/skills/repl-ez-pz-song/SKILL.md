---
name: repl-ez-pz-song
description: Compose, arrange, or repair importable version 12 song JSON for the repl-ez-pz composition studio. Use for studio projects with chords, instruments, melodies, drum patterns, or playlist tracks.
---

# Compose a repl-ez-pz song

Deliver one complete UTF-8 `.json` file for **Import JSON**. If attachments are unavailable, return the JSON in a single code block. For a raw JSON consumer, omit fences and commentary. Use strict JSON with double quotes, no comments, trailing commas, placeholders, or code. Keep the serialized text within 100,000 UTF-16 code units. Minify if needed.

## Plan the music

Follow the requested key, tempo, feel, form and instrumentation. Choose missing details to fit the song. In 4/4, one bar lasts `240 / bpm` seconds. Sketch the bar counts before building clips. Reuse section indices for returning material. Create a separate section when the notes change. Vary density by leaving lanes empty, changing grooves or introducing a melody later.

For edits, preserve unrelated tracks and arrangement choices. All references are zero-based array indices. Reordering source sections, tracks or patterns requires updating their references.

## Complete example

This eight-bar song opens with piano alone for two bars. The same piano returns with bass and drums for four bars, then the full closing section plays twice. Use it as a structural example and adapt the music to the request.

```json
{
  "version": 12,
  "name": "Window Seat",
  "bpm": 96,
  "lanes": [
    {"kind":"instrument","name":"Keys","muted":false,"solo":false},
    {"kind":"instrument","name":"Bass","muted":false,"solo":false},
    {"kind":"section","name":"Ending","muted":false,"solo":false},
    {"kind":"drums","name":"Kit","muted":false,"solo":false}
  ],
  "sections": [
    {
      "name":"A","tonic":"C","mode":"major","repeat":1,
      "degrees":["ii9","V7"],"beatsPerChord":4,
      "tracks":[
        {
          "name":"Soft keys","instrument":"piano","voicing":"smooth",
          "spacing":"closed","octave":4,"gain":0.2,"muted":false,
          "rhythm":[true,false,false,true],
          "melody":[null],"melodyWeights":[1],"melodyTies":[false]
        },
        {
          "name":"Pulse","instrument":"bass","voicing":"bass",
          "spacing":"closed","octave":2,"gain":0.34,"muted":false,
          "rhythm":[true,false,true,false],
          "melody":[null],"melodyWeights":[1],"melodyTies":[false]
        }
      ]
    },
    {
      "name":"Resolve","tonic":"C","mode":"major","repeat":1,
      "degrees":["Imaj7"],"beatsPerChord":4,
      "tracks":[
        {
          "name":"Answer","instrument":"guitar","voicing":"melody",
          "spacing":"closed","octave":4,"gain":0.23,"muted":false,
          "rhythm":[true],
          "melody":[{"note":"E","octave":4},{"note":"G","octave":4},null,{"note":"C","octave":5}],
          "melodyWeights":[1,1,1,3],"melodyTies":[false,false,false,false]
        }
      ]
    }
  ],
  "drumPatterns":[
    {
      "name":"Pocket",
      "drums":{"enabled":true,"kit":"808","gain":0.48,
        "hits":{"kick":[0,12,16],"snare":[8,24],"hiHat":[0,4,8,12,16,20,24,28],"rimshot":[]}}
    }
  ],
  "playlist":[
    {"repeat":1,"clips":[{"kind":"instrument","section":0,"track":0},null,null,null]},
    {"repeat":2,"clips":[{"kind":"instrument","section":0,"track":0},{"kind":"instrument","section":0,"track":1},null,{"kind":"drums","pattern":0}]},
    {"repeat":2,"clips":[null,null,{"kind":"section","section":1},null]}
  ]
}
```

## Format rules

Keep the fields shown above, including inactive track settings. Song, section, track and pattern names are nonblank strings up to 80 characters. Lane names are optional. Use numeric BPM from 40 to 240 and gains from 0 to 1.

### Harmony

- Provide 1–16 sections, each with 1–16 degrees, 1–8 pitched tracks, and `beatsPerChord` from 0.25 to 16. Both repeat fields take integers from 1 to 16. Section repeat is the default for new placements. Only playlist repeat determines playback.
- Use JSON null for a chord rest, for example `"degrees":["I",null,"vi","IV"]`. Each rest counts toward the 16-slot limit and needs its own duration in individual mode. Chord and bass voicings rest while independent melody and drums continue.
- For individual note lengths, add `"chordTiming":{"enabled":true,"beats":[2,1,0.5,0.5]}` to a four-chord section. Supply one duration per degree, each 0.25–16 quarter-note beats. Whole, half, quarter, eighth and sixteenth are 4, 2, 1, 0.5 and 0.25. Dotted notes last 1.5 times as long. Sum the durations before rounding up to bars. Keep `beatsPerChord` for shared timing when the checkbox is off. Omit `chordTiming` for uniform lengths.
- Use `major`, `minor`, `harmonicMinor` or `melodicMinor` (ascending). Tonic and melody pitches accept uppercase A–G, single flats like `Bb`, and sharps `C# D# F# G# A#`. Use ASCII b and #.
- Store Roman degrees I through VII. Mode sets root offsets. Case and suffix explicitly choose quality, even in minor. For example, use `i` for the minor tonic. A single leading b or # shifts the root one semitone.
- Valid forms include `I`, `i`, `i°`, `I7`, `Imaj7`, `i7`, `i°7`, `iø7`, `I9`, `Imaj9`, `i9`. Uppercase 7 and 9 are dominant. In C major, Dm9–G7–Cmaj7 becomes `["ii9","V7","Imaj7"]`. Ninth chords include a seventh.

### Pitched tracks

- Instruments are `piano`, `guitar` and `bass`. Choose `smooth` for voice leading, `root` for root-position chords, `bass` for single roots or `melody` for explicit notes. Spacing is `closed` or `drop2`. Track octave is an integer from 2 to 5.
- Rhythm is 1–16 booleans dividing **each chord** evenly. True triggers a note, false rests. Use `[true]` for sustained chords.
- By default melody spans the **whole phrase** before bar padding. Supply 1–32 pitches or null rests. Pitch octave is an integer from 2 to 6. Give each slot a weight from 0.25 to 16 and a boolean tie flag. All three arrays must have equal length. Durations are proportional to weights. A true flag continues the preceding identical pitch and octave. The first slot and rests cannot tie.
- For fixed lengths set `"melodyTiming":"beats"` on the melody track. Then `melodyWeights` are literal beats for notes and rests. The longest part determines section length before bar padding.

### Beats and placement

- Drums live only in `drumPatterns`. Use `[]` for drumless music. Each enabled pattern loops one bar. Kits are strings `default`, `808`, `909` or `acoustic`. Include all four hit arrays with unique integer slots 0–31 per voice. Beats 1–4 start at 0, 8, 16, 24.
- Playlist entries are consecutive columns. Each `clips` array has exactly one item per lane in lane order. Use null for silence. Clip kind must match lane kind. A section clip plays all its pitched tracks. An instrument clip plays one track within its section. A drums clip references a pattern. Avoid doubling a part by placing both its section and its individual clip together.
- Each column lasts the longest selected pitched phrase rounded up to whole bars, or one bar without pitched clips. Shorter parts loop. Multiply by the column repeat count, then sum across columns. A solo lane silences all non-solo lanes.

## Check before delivery

Parse the JSON, verify indices, check duration against the plan, and confirm the playlist contains audible events. Check mute, solo, rests, gains and empty cells. A section in the library alone makes no sound.

With a repl-ez-pz checkout and dependencies installed, run the following from the repository root, replacing the filename. The test uses the studio importer and arrangement compiler. Without the checkout, perform the checks above and state what you verified if the requested output permits commentary.

```sh
# Linux or WSL
SONG_JSON=MySong.json npm test -- tests/composer/song-skill.test.ts
```

```powershell
# PowerShell
$env:SONG_JSON = 'MySong.json'
npm test -- tests/composer/song-skill.test.ts
Remove-Item Env:SONG_JSON
```
