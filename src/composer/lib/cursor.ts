import { phraseTiming, trackBeats } from './chord-timing.js';
import { columnPlan } from './lanes.js';
import type { ComposerProject } from './project.js';

/** One scheduler cycle is one quarter-note beat. Padding occupies the final rest card. */
export function createPlaybackCursor(project: ComposerProject) {
  const timings = project.sections.map(phraseTiming);
  let total = 0;
  const spans = project.playlist.map((entry, index) => {
    const length = columnPlan(project, entry).bars * 4;
    const start = total;
    total += length * entry.repeat;
    return { entry, index, length, start, end: total };
  });
  return (beat: number, trackIndex: number, selected?: number) => {
    if (!Number.isFinite(beat) || beat < 0) return;
    const time = beat % total;
    const span = spans.find(({ end }) => time < end);
    if (!span) return;
    const { entry, index, length, start } = span;
    const source = entry.clips.find((c) => c && c.kind !== 'drums');
    const sectionIndex =
      selected ?? (source && 'section' in source ? source.section : 0);
    const section = project.sections[sectionIndex];
    const { total: phrase, bars, lengths } = timings[sectionIndex];
    const offset = ((time - start) % length) % (bars * 4);
    let chord = 0;
    let end = lengths[0];
    while (chord < lengths.length && offset >= end) {
      chord++;
      end += lengths[chord] ?? 0;
    }
    const track = section.tracks[trackIndex];
    let melody = -1;
    if (track?.voicing === 'melody' && offset < trackBeats(track, phrase)) {
      const weights = track.melodyWeights;
      const weight =
        track.melodyTiming === 'beats'
          ? offset
          : (offset * weights.reduce((sum, n) => sum + n, 0)) / phrase;
      let boundary = 0;
      melody = weights.findIndex((n) => (boundary += n) > weight);
    }
    return { section: index, chord, melody };
  };
}
