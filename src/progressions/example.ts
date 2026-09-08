import { createProgression, type Degree } from './lib/progression.js';

export const exampleDegrees = [
  'I',
  'V',
  'IV',
  'vi',
] as const satisfies readonly Degree[];

/** C major, G major, F major, A minor. Change the tonic to transpose. */
export const exampleProgression = createProgression('C', exampleDegrees);
