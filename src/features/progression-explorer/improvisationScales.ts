import { recommendImprovisationScales } from "@/features/improvisation/recommendScales";
import { reduceChordToPower } from "@/features/progression-arrangements/transform";
import type { ResolvedProgression } from "@/features/progressions";

export const getExplorerImprovisationScales = (
  progression: ResolvedProgression,
  reduceToPower: boolean,
) => {
  let steps = progression.steps;
  if (reduceToPower) {
    // Match arrangement generation: one incompatible chord makes the entire
    // reduction unavailable, regardless of what the current guitar can play.
    const transformed = progression.steps.flatMap((step) => {
      const chord = reduceChordToPower(
        step.chord,
        progression.tonic,
        progression.selectedScale,
      );
      return chord ? [{ ...step, chord }] : [];
    });
    if (transformed.length === steps.length) steps = transformed;
  }
  return {
    ...recommendImprovisationScales(progression, steps),
    reduced: steps.some(
      ({ chord }, index) =>
        chord.formula.id !== progression.steps[index].chord.formula.id,
    ),
    powerOnly: steps.every(({ chord }) => chord.formula.id === "power5"),
  };
};

export const summarizeExplorerScaleReferences = ({
  coveringScale,
  practicalScale,
  bluesScale,
  groups,
}: ReturnType<typeof getExplorerImprovisationScales>) => {
  type Scale = NonNullable<typeof coveringScale>;
  type Scope = "entire-progression" | "pentatonic" | "blues";
  const boards = new Map<
    string,
    {
      scale: Scale;
      scopes: Scope[];
      chordGroups: (typeof groups)[number]["steps"][];
    }
  >();
  const getBoard = (scale: Scale) => {
    // The spelled tonic is part of the reference: enharmonic keys can
    // label the same physical positions differently.
    const id = `${scale.root}:${scale.scale}`;
    const existing = boards.get(id);
    if (existing) return existing;
    const board = { scale, scopes: [], chordGroups: [] };
    boards.set(id, board);
    return board;
  };
  if (coveringScale) getBoard(coveringScale).scopes.push("entire-progression");
  if (practicalScale) getBoard(practicalScale).scopes.push("pentatonic");
  if (bluesScale) getBoard(bluesScale).scopes.push("blues");
  for (const { scale, steps } of groups) {
    if (scale) getBoard(scale).chordGroups.push(steps);
  }
  return {
    boards: [...boards.values()],
    chordToneGroups: groups.filter(({ scale }) => !scale),
  };
};
