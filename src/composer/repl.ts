import { projectArrangement, type ComposerProject } from './lib/project.js';
import { instrumentPresets } from '../instruments/strudel.js';
import { toStrudelPolyphony } from '../polyphony/strudel.js';
import { toStrudelDrumGrid } from '../drums/strudel.js';
import { DrumKit } from '../drums/lib/kits.js';
import { drumTrackGridSize } from '../tracks/lib/drum-track.js';
import { trackStepDurationsInBeats } from '../tracks/lib/track.js';

/** Self-contained REPL expression. One cycle is one 4/4 bar. */
export function replCode(project: ComposerProject): string {
  if (!project.playlist.length)
    return '// Add a clip to the arrangement first.';
  const { entries, timing } = projectArrangement(project);
  const columns = entries.map(({ section, repeat = 1 }) => {
    const parts: string[] = [];
    for (const track of section.tracks) {
      if (track.muted || !track.instrument) continue;
      const preset = instrumentPresets[track.instrument];
      const durations = trackStepDurationsInBeats(track, timing);
      const length = durations.reduce((a, b) => a + b, 0);
      const steps = track.steps.map(
        (step, i) => `[${durations[i]}, note("${toStrudelPolyphony(step)}")]`,
      );
      parts.push(
        `timeCat(${steps.join(', ')}).slow(${length}/4).sound("${preset.sound}").gain(${track.gain}).attack(${preset.attack}).release(${preset.release}).lpf(${preset.cutoff})`,
      );
    }
    for (const track of section.drums) {
      if (track.muted) continue;
      // The studio's dirt808 alias is private to its sample loader.
      const machine =
        track.kit === DrumKit.TR808 || track.kit === DrumKit.TR909;
      const grid = toStrudelDrumGrid(
        track.hits,
        drumTrackGridSize(track, timing),
        machine ? DrumKit.Default : track.kit,
      );
      const bank = machine ? `.bank("RolandTR${track.kit}")` : '';
      parts.push(`s("${grid}")${bank}.gain(${track.gain})`);
    }
    if (!parts.length) return `[${section.bars * repeat}, silence]`;
    // Reset shorter clips at each repeat, even for uneven column lengths.
    return `[${section.bars * repeat}, pure(stack(\n    ${parts.join(',\n    ')}\n  )).slow(${section.bars}).restartJoin()]`;
  });
  return `setcpm(${timing.bpm}/4)\narrange(\n  ${columns.join(',\n  ')}\n)`;
}
