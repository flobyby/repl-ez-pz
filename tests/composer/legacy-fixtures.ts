import { defaultComposerDrums } from '../../src/composer/lib/drums.js';
import {
  exampleProject as currentProject,
  exampleDrumProject as currentDrumProject,
  exampleBandProject as currentBandProject,
} from '../../src/composer/example.js';
import type { ComposerProject } from '../../src/composer/lib/project.js';

/** Prior schema retained as migration/regression fixtures. */
function legacy(project: ComposerProject) {
  return {
    ...project.sections[0],
    version: 3,
    drums: project.drumPatterns[0]?.drums ?? defaultComposerDrums(),
    name: project.name,
    bpm: project.bpm,
  };
}
export const exampleProject = legacy(currentProject);
export const exampleDrumProject = legacy(currentDrumProject);
export const exampleBandProject = legacy(currentBandProject);

export function legacySections(project: ComposerProject) {
  return project.sections.map((section, i) => ({
    ...section,
    drums:
      project.drumPatterns[i]?.drums ??
      project.drumPatterns[0]?.drums ??
      defaultComposerDrums(),
  }));
}
