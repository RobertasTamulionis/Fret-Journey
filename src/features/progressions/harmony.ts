import {
  getPitchClass,
  getPitchClassAtOffset,
  theoryScaleDefinitions,
} from "@/helpers/musicTheory";
import type { TheoryScaleName } from "@/helpers/typesHelpers";
import type { ResolvedChord } from "./types";

export const isModalFramework = (scale: TheoryScaleName): boolean =>
  scale === "dorian" ||
  scale === "phrygian" ||
  scale === "lydian" ||
  scale === "mixolydian" ||
  scale === "locrian" ||
  scale === "phrygian-dominant";

export const getScalePitchClasses = (root: string, scale: TheoryScaleName) => {
  const tonic = getPitchClass(root);
  return new Set(
    theoryScaleDefinitions[scale].tones.map(({ semitones }) =>
      getPitchClassAtOffset(tonic, semitones),
    ),
  );
};

// A pitch-set comparison only. Callers supply the intended scale root and
// collection explicitly, so this is equally usable for key or chord analysis.
export const compareHarmonyToScale = (
  chords: readonly Pick<ResolvedChord, "tones">[],
  scaleRoot: string,
  scale: TheoryScaleName,
) => {
  const scalePitches = getScalePitchClasses(scaleRoot, scale);
  const tonesOutsideScale = chords.flatMap(({ tones }) =>
    tones.filter(({ pitchClass }) => !scalePitches.has(pitchClass)),
  );
  return {
    containsAllChordTones: tonesOutsideScale.length === 0,
    containsAllRequiredTones: tonesOutsideScale.every(
      ({ required }) => !required,
    ),
    tonesOutsideScale,
  };
};
