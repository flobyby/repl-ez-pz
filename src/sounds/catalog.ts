export type SoundSource = 'sample' | 'synthesizer';

export interface SoundGroup {
  readonly title: string;
  readonly sounds: readonly Sound[];
}

export interface Sound {
  readonly id: string;
  readonly label: string;
  readonly source: SoundSource;
}

export interface AvailablePack {
  readonly name: string;
  readonly description: string;
  readonly status: 'not-installed';
}

export const dirtSamplesSource = 'github:tidalcycles/dirt-samples';

const synthesizerGroups: readonly SoundGroup[] = [
  {
    title: 'Oscillators',
    sounds: [
      { id: 'sine', label: 'Sine', source: 'synthesizer' },
      { id: 'triangle', label: 'Triangle', source: 'synthesizer' },
      { id: 'square', label: 'Square', source: 'synthesizer' },
      { id: 'sawtooth', label: 'Sawtooth', source: 'synthesizer' },
    ],
  },
  {
    title: 'Noise',
    sounds: [
      { id: 'white', label: 'White noise', source: 'synthesizer' },
      { id: 'pink', label: 'Pink noise', source: 'synthesizer' },
      { id: 'brown', label: 'Brown noise', source: 'synthesizer' },
      { id: 'crackle', label: 'Crackle', source: 'synthesizer' },
    ],
  },
];

const drumGroups: readonly SoundGroup[] = [
  {
    title: 'Drums',
    sounds: [
      { id: 'bd', label: 'Kick drum', source: 'sample' },
      { id: 'sd', label: 'Snare drum', source: 'sample' },
      { id: 'rim', label: 'Rimshot', source: 'sample' },
      { id: 'cp', label: 'Clap', source: 'sample' },
    ],
  },
  {
    title: 'Hi-hats and cymbals',
    sounds: [
      { id: 'hh', label: 'Closed hi-hat', source: 'sample' },
      { id: 'oh', label: 'Open hi-hat', source: 'sample' },
      { id: 'cr', label: 'Crash cymbal', source: 'sample' },
      { id: 'rd', label: 'Ride cymbal', source: 'sample' },
    ],
  },
  {
    title: 'Toms and percussion',
    sounds: [
      { id: 'ht', label: 'High tom', source: 'sample' },
      { id: 'mt', label: 'Medium tom', source: 'sample' },
      { id: 'lt', label: 'Low tom', source: 'sample' },
      { id: 'sh', label: 'Shaker', source: 'sample' },
      { id: 'cb', label: 'Cowbell', source: 'sample' },
      { id: 'tb', label: 'Tambourine', source: 'sample' },
      { id: 'perc', label: 'Percussion', source: 'sample' },
      { id: 'misc', label: 'Miscellaneous', source: 'sample' },
      { id: 'fx', label: 'Effects', source: 'sample' },
    ],
  },
];

/** Every sound configured by the application without an additional package. */
export const installedSoundGroups: readonly SoundGroup[] = [
  ...synthesizerGroups,
  ...drumGroups,
];

/** Sound sources that can be added later without being installed automatically. */
export const availablePacks: readonly AvailablePack[] = [
  {
    name: 'General MIDI SoundFonts',
    description:
      'Piano, basses, strings, brass, organs, and other GM instruments.',
    status: 'not-installed',
  },
  {
    name: 'Custom sample map',
    description:
      'A named collection of audio files from a public URL or GitHub repository.',
    status: 'not-installed',
  },
  {
    name: 'CSound instrument collection',
    description:
      'Experimental programmable instruments loaded from a Csound orchestra file.',
    status: 'not-installed',
  },
];
