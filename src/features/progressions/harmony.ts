import { getScaleTones } from "@/helpers/musicTheory";
import type { TheoryScaleName } from "@/helpers/typesHelpers";
import type { ResolvedChord } from "./types";

export const isModalFramework = (scale: TheoryScaleName): boolean =>
  scale === "dorian" ||
  scale === "phrygian" ||
  scale === "lydian" ||
  scale === "mixolydian" ||
  scale === "locrian" ||
  scale === "phrygian-dominant";

// A pitch-set comparison only. Callers supply the intended scale root and
// collection explicitly, so this is equally usable for key or chord analysis.
export const compareHarmonyToScale = (
  chords: readonly Pick<ResolvedChord, "tones">[],
  scaleRoot: Parameters<typeof getScaleTones>[0],
  scale: TheoryScaleName,
) => {
  const scalePitches = new Set(
    getScaleTones(scaleRoot, scale).map(({ pitchClass }) => pitchClass),
  );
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
