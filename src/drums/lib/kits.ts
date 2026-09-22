/** Kit identities are independent of any audio engine's sample names. */
export const DrumKit = {
  Default: 'default',
  TR808: '808',
  TR909: '909',
  Acoustic: 'acoustic',
} as const;

export type DrumKit = (typeof DrumKit)[keyof typeof DrumKit];

export const drumKits: readonly {
  readonly id: DrumKit;
  readonly name: string;
}[] = [
  { id: DrumKit.Default, name: 'Original' },
  { id: DrumKit.TR808, name: '808' },
  { id: DrumKit.TR909, name: '909' },
  { id: DrumKit.Acoustic, name: 'Acoustic' },
];
