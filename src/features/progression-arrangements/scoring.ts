import type { ExpandedVoicing } from "@/features/voicings";
import type { ArrangementWeights } from "./policies";
import type { MusicalMovement, TransitionScore, VoiceMatch } from "./types";

/** Given bass-to-treble MIDI arrays, match the smaller side to an ordered subset. */
export const matchRegisteredVoices = (
  from: readonly number[],
  to: readonly number[],
): MusicalMovement => {
  const reversed = from.length > to.length;
  const smaller = reversed ? to : from;
  const larger = reversed ? from : to;
  const width = larger.length + 1;
  const costs = new Float64Array((smaller.length + 1) * width);
  const retained = new Int8Array(costs.length);
  const matched = new Uint8Array(costs.length);
  for (let i = 1; i <= smaller.length; i++) {
    costs[i * width] = Infinity;
    for (let j = 1; j <= larger.length; j++) {
      const index = i * width + j;
      const previous = index - width - 1;
      const interval = Math.abs(smaller[i - 1] - larger[j - 1]);
      const useCost = costs[previous] + interval;
      const useRetained = retained[previous] + Number(interval === 0);
      const skipCost = costs[index - 1];
      if (
        useCost < skipCost ||
        (useCost === skipCost && useRetained >= retained[index - 1])
      ) {
        costs[index] = useCost;
        retained[index] = useRetained;
        matched[index] = 1;
      } else {
        costs[index] = skipCost;
        retained[index] = retained[index - 1];
      }
    }
  }
  const matches: VoiceMatch[] = [];
  let i = smaller.length;
  let j = larger.length;
  while (i > 0 && j > 0) {
    if (matched[i * width + j]) {
      const a = smaller[i - 1];
      const b = larger[j - 1];
      matches.push(
        reversed ? { fromMidi: b, toMidi: a } : { fromMidi: a, toMidi: b },
      );
      i--;
    }
    j--;
  }
  const endpoint = costs.length - 1;
  return {
    matches: matches.reverse(),
    retainedVoices: retained[endpoint],
    meanVoiceMovement: smaller.length ? costs[endpoint] / smaller.length : 0,
    unmatchedVoices: larger.length - smaller.length,
    bassMovement: smaller.length ? Math.abs(from[0] - to[0]) : 0,
    upperMovement: smaller.length
      ? Math.abs(from[from.length - 1] - to[to.length - 1])
      : 0,
  };
};

export const scoreArrangementTransition = (
  from: ExpandedVoicing,
  to: ExpandedVoicing,
  weights: ArrangementWeights,
): TransitionScore => {
  const musical =
    from.registeredPitches && to.registeredPitches
      ? matchRegisteredVoices(from.registeredPitches, to.registeredPitches)
      : null;
  const fromCount = from.strings.filter(
    (string) => string.kind !== "muted",
  ).length;
  const toCount = to.strings.filter((string) => string.kind !== "muted").length;
  const physical = {
    fretShift: Math.abs(from.baseFret - to.baseFret),
    changedStrings: from.strings.filter(
      (state, index) =>
        (state.kind === "muted") !== (to.strings[index]?.kind === "muted"),
    ).length,
    voiceCountChange: Math.abs(fromCount - toCount),
  };
  return {
    musical,
    physical,
    cost:
      weights.fretShift * physical.fretShift +
      weights.strings * physical.changedStrings +
      (musical
        ? weights.voices *
            (musical.meanVoiceMovement + 6 * musical.unmatchedVoices) -
          weights.common * musical.retainedVoices +
          weights.bass * musical.bassMovement +
          weights.upper * musical.upperMovement
        : weights.strings * physical.voiceCountChange),
  };
};

export const scoreArrangementGrip = (
  grip: ExpandedVoicing,
  maxVoices: number,
  weights: ArrangementWeights,
): number => {
  const voices = grip.strings.filter(
    (string) => string.kind !== "muted",
  ).length;
  const fingers = new Set(grip.fingers?.map(({ finger }) => finger)).size;
  const barre =
    grip.barre?.reduce(
      (total, item) => total + item.toStringIndex - item.fromStringIndex + 1,
      0,
    ) ?? 0;
  return (
    weights.gripRank * grip.rank +
    weights.fingers * fingers +
    weights.barre * barre +
    weights.omissions * grip.omissions.length +
    weights.voiceDeficit * (maxVoices - voices)
  );
};
