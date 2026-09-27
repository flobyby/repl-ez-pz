import type { TourStep } from './lib/tour.js';

/** The home-page tour: follow a link to explore, then reopen to start again. */
export const discoverySteps: readonly TourStep[] = [
  {
    title: 'Listen and explore',
    description:
      'Each song demonstrates a building block of musical composition. Choose Play to hear it. Starting another song replaces the current one; Stop ends playback. This tour never starts audio for you.',
    link: { label: 'Explore the songs', href: '#songs' },
  },
  {
    title: 'Build chords, then choose their voices',
    description:
      'A chord chooses notes, such as C, E, and G. A progression places chords in order. Voicing chooses octaves and inversions, while polyphony groups pitches to sound together.',
    link: {
      label: 'Find the chord progression demo',
      href: '#song-chord-progression',
    },
  },
  {
    title: 'Combine parts with tracks',
    description:
      'A track is a named sequence of notes or chords, with its own volume and mute setting. Stack chord and bass tracks to hear independent parts together. Drum tracks hold repeating hit patterns.',
    link: { label: 'Find the tracks demo', href: '#song-tracks' },
  },
  {
    title: 'Share a clock',
    description:
      'Tempo sets the speed in quarter-note beats per minute. A time signature defines a bar. Tracks normally share it, but a 7/4 drum part can run alongside 4/4 chords: their bar starts drift apart and meet again.',
    link: { label: 'Find the shared timing demo', href: '#song-shared-timing' },
  },
  {
    title: 'Turn sections into a song',
    description:
      'A section groups tracks for a fixed number of song bars. An arrangement puts sections in order and repeats them. Tracks restart at each section boundary; empty sections create breaks. The complete arrangement loops until stopped.',
    link: { label: 'Find the arrangement demo', href: '#song-arrangements' },
  },
  {
    title: 'Choose the sound',
    description:
      'The composition describes what to play; sounds give it a voice. Browse synths and samples in the sound library. The drum loop library lets you preview grooves and change kits without changing the rhythm. Samples load on first playback.',
    link: { label: 'Explore the sound library', href: '/sound-library.html' },
  },
];
