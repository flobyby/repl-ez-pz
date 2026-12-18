import { chromaticNotes } from '../../notes/lib/note.js';
import type { Pitch } from '../../voicings/lib/voicing.js';

export const rollPitchCount = 60;
export function rollPitch(row: number): Pitch {
  const index = Math.max(0, Math.min(59, Math.round(row)));
  const semitone = 59 - index;
  return {
    note: chromaticNotes[semitone % 12],
    octave: 2 + Math.floor(semitone / 12),
  };
}
export function pitchRow(pitch: Pitch): number {
  return 59 - ((pitch.octave - 2) * 12 + chromaticNotes.indexOf(pitch.note));
}
export function rollLayout(weights: readonly number[]) {
  if (
    !weights.length ||
    weights.some((w) => !Number.isFinite(w) || w < 0.25 || w > 16)
  )
    return [];
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let start = 0;
  return weights.map((weight) => {
    const slot = { start: start / total, width: weight / total };
    start += weight;
    return slot;
  });
}
/** Solve the proportional end position while leaving all other weights fixed. */
export function resizedWeight(
  weights: readonly number[],
  index: number,
  end: number,
  fixed = false,
): number {
  const before = weights
    .slice(0, index)
    .reduce((sum, weight) => sum + weight, 0);
  const others = weights.reduce(
    (sum, weight, i) => sum + (i === index ? 0 : weight),
    0,
  );
  if (fixed) {
    const beats = end * (others + weights[index]) - before;
    return Math.max(0.25, Math.min(16, Math.round(beats * 4) / 4));
  }
  if (!others) return weights[index];
  // The final boundary is fixed at 1, so interpret its drag as a weight delta.
  if (index === weights.length - 1) {
    return Math.max(
      0.25,
      Math.min(
        16,
        Math.round(
          (weights[index] + (end - 1) * (others + weights[index])) * 4,
        ) / 4,
      ),
    );
  }
  const fraction = Math.max(0, Math.min(0.999999, end));
  const weight = (fraction * others - before) / (1 - fraction);
  return Math.max(0.25, Math.min(16, Math.round(weight * 4) / 4));
}
