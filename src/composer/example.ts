import { parseProject } from './lib/project.js';

export const exampleProject = parseProject({
  version: 1,
  name: 'My first progression',
  tonic: 'C',
  mode: 'major',
  degrees: ['I', 'V', 'vi', 'IV'],
  bpm: 100,
  instrument: 'piano',
  spacing: 'closed',
  octave: 4,
  voicing: 'smooth',
  beatsPerChord: 4,
});
