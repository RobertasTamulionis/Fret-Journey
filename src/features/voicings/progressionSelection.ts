import type { ResolvedProgression } from "@/features/progressions";
import type { PlayableVoicing } from "./types";

export type SelectedProgressionVoicing = {
  readonly id: string;
  readonly durationBeats: number;
  readonly voicing: PlayableVoicing;
};

export const getSelectedProgressionVoicings = (
  progression: Pick<ResolvedProgression, "steps">,
  voicingsByStep: readonly (readonly PlayableVoicing[])[],
  selectedSignatures: Readonly<Record<string, string>>,
): readonly SelectedProgressionVoicing[] =>
  progression.steps.map((step, index) => {
    const choices = voicingsByStep[index];
    const voicing =
      choices.find(
        ({ signature }) => signature === selectedSignatures[step.id],
      ) ?? choices[0];
    if (!voicing) {
      throw new Error(
        `No playable voicing is available for ${step.chord.name}.`,
      );
    }
    return { durationBeats: step.durationBeats, id: step.id, voicing };
  });

// Keep only selections resolved against the current candidate objects. Returning
// the original map when unchanged avoids an effect/render reconciliation loop.
export const reconcileProgressionVoicingSignatures = (
  selected: readonly SelectedProgressionVoicing[],
  previous: Record<string, string>,
): Record<string, string> => {
  const next = Object.fromEntries(
    selected.map(({ id, voicing }) => [id, voicing.signature]),
  );
  return Object.keys(previous).length === selected.length &&
    selected.every(({ id, voicing }) => previous[id] === voicing.signature)
    ? previous
    : next;
};

export const getVoicingFrettedPositions = (
  voicing: PlayableVoicing,
): ReadonlySet<string> =>
  new Set(
    voicing.strings.flatMap((state) =>
      state.kind === "fretted" ? [`${state.stringIndex}-${state.fret}`] : [],
    ),
  );
