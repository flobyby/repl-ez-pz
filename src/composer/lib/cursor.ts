import type { ComposerProject } from './project.js';

/** One scheduler cycle is one quarter-note beat. Padding occupies the final rest card. */
export function createPlaybackCursor(project: ComposerProject) {
  let total = 0;
  const spans = project.playlist.map((entry, index) => {
    const section = project.sections[entry.section];
    const phrase = section.degrees.length * section.beatsPerChord;
    const length = Math.ceil(phrase / 4) * 4;
    const start = total;
    total += length * entry.repeat;
    return { section, index, phrase, length, start, end: total };
  });
  return (beat: number, trackIndex: number) => {
    if (!Number.isFinite(beat) || beat < 0) return;
    const time = beat % total;
    const span = spans.find(({ end }) => time < end);
    if (!span) return;
    const { section, index, phrase, length, start } = span;
    const offset = (time - start) % length;
    const chord = Math.min(
      section.degrees.length,
      Math.floor(offset / section.beatsPerChord),
    );
    const track = section.tracks[trackIndex];
    let melody = -1;
    if (offset < phrase && track?.voicing === 'melody') {
      const weights = track.melodyWeights;
      const weight = (offset * weights.reduce((sum, n) => sum + n, 0)) / phrase;
      let boundary = 0;
      melody = weights.findIndex((n) => (boundary += n) > weight);
    }
    return { section: index, chord, melody };
  };
}
