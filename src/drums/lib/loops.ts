export type DrumVoice = 'kick' | 'snare' | 'hiHat' | 'rimshot';
export type DrumLoopId =
  | 'rock.simple'
  | 'rock.syncop'
  | 'rock.four-on-the-floor'
  | 'reggae'
  | 'reggae.one-drop'
  | 'trap'
  | 'waltz';
export interface DrumLoop {
  readonly id: DrumLoopId;
  readonly name: string;
  readonly description: string;
  readonly beatsPerBar: 3 | 4;
  readonly beatUnit: 4;
  readonly bpm: number;
  /** Eight grid steps per quarter note (32nd notes). */
  readonly subdivisions: 8;
  /** Zero-based hit positions within one bar. */
  readonly hits: Readonly<Record<DrumVoice, readonly number[]>>;
}

const eighths = [0, 4, 8, 12, 16, 20, 24, 28];

export const drumLoops: readonly DrumLoop[] = [
  {
    id: 'rock.simple',
    name: 'Rock — Simple',
    description: 'Kick on 1 and 3, snare on 2 and 4, steady eighth-note hats.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 110,
    subdivisions: 8,
    hits: { kick: [0, 16], snare: [8, 24], hiHat: eighths, rimshot: [] },
  },
  {
    id: 'rock.syncop',
    name: 'Rock — Syncop',
    description:
      'A backbeat with offbeat kicks and a pickup into the next bar.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 110,
    subdivisions: 8,
    hits: {
      kick: [0, 12, 18, 28],
      snare: [8, 24],
      hiHat: eighths,
      rimshot: [],
    },
  },
  {
    id: 'rock.four-on-the-floor',
    name: 'Rock — Four on the floor',
    description: 'Kick on every quarter note, snare on 2 and 4.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 120,
    subdivisions: 8,
    hits: { kick: [0, 8, 16, 24], snare: [8, 24], hiHat: eighths, rimshot: [] },
  },
  {
    id: 'reggae',
    name: 'Reggae',
    description:
      'A straight two-drop groove: kick on 1 and 3, rimshot on 3, offbeat hats.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 80,
    subdivisions: 8,
    hits: { kick: [0, 16], snare: [], hiHat: [4, 12, 20, 28], rimshot: [16] },
  },
  {
    id: 'reggae.one-drop',
    name: 'Reggae — One Drop',
    description: 'Beat 1 left empty; kick and rimshot land together on beat 3.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 76,
    subdivisions: 8,
    hits: { kick: [16], snare: [], hiHat: [4, 12, 20, 28], rimshot: [16] },
  },
  {
    id: 'trap',
    name: 'Trap drums',
    description:
      'Half-time snare on beat 3, syncopated kicks, and 32nd-note hat and snare rolls.',
    beatsPerBar: 4,
    beatUnit: 4,
    bpm: 140,
    subdivisions: 8,
    hits: {
      kick: [0, 11, 20, 26],
      snare: [16, 28, 29, 30, 31],
      hiHat: [
        0, 2, 4, 6, 7, 8, 10, 12, 13, 14, 15, 16, 18, 20, 22, 23, 24, 26, 28,
        29, 30, 31,
      ],
      rimshot: [],
    },
  },
  {
    id: 'waltz',
    name: 'Waltz',
    description:
      'Kick on 1, snare on 2 and 3, hats on each beat with no offbeats.',
    beatsPerBar: 3,
    beatUnit: 4,
    bpm: 90,
    subdivisions: 8,
    hits: {
      kick: [0],
      snare: [8, 16],
      hiHat: [0, 8, 16],
      rimshot: [],
    },
  },
];

export function getDrumLoop(id: DrumLoopId): DrumLoop {
  const loop = drumLoops.find((candidate) => candidate.id === id);
  if (!loop) throw new RangeError(`Unknown drum loop: ${id}`);
  return loop;
}

/** A cycle is one bar, regardless of meter. */
export function drumLoopCyclesPerSecond(loop: DrumLoop): number {
  return loop.bpm / (60 * loop.beatsPerBar);
}
