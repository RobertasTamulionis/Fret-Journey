import type {
  ArrangementPolicyId,
  ArrangementResult,
} from "@/features/progression-arrangements";

export const explorerStyles = {
  "open-position": {
    label: "Open position",
    description: "Use open strings and stay within the first four frets.",
  },
  "movable-full": {
    label: "Movable full chords",
    description: "Use complete grips with no open strings.",
  },
  "validated-barre": {
    label: "Barre chords",
    description: "Use a barre on every chord.",
  },
  "compact-triad": {
    label: "Compact triads",
    description: "Play all three chord tones on adjacent strings.",
  },
  "smooth-voice-leading": {
    label: "Smooth voice leading",
    description: "Mix grip types to keep notes close between chords.",
  },
  "spread-triad": {
    label: "Spread triads",
    description: "Space the three chord tones across more than an octave.",
  },
  "drop-2": {
    label: "Drop 2",
    description: "Play four-note seventh chords in Drop 2 positions.",
  },
  extended: {
    label: "Extended chords",
    description:
      "Bring out the ninth, eleventh, or thirteenth in the authored chords.",
  },
  power: {
    label: "Power chords",
    description: "Play authored root-and-fifth chords in compact grips.",
  },
  "reduce-to-power": {
    label: "Reduce to power chords",
    description:
      "Change the harmony by keeping each chord’s root and perfect fifth.",
  },
} satisfies Record<ArrangementPolicyId, { label: string; description: string }>;

export const getExplorerArrangementMessage = (
  result: ArrangementResult | null,
): string | null => {
  if (!result) return "Generating arrangement…";
  if (result.status === "available") {
    return result.search.truncated
      ? "The search reached its limit. These grips form a complete arrangement."
      : null;
  }
  switch (result.reason) {
    case "register-required":
      return "This style needs a tuning preset with verified octaves.";
    case "candidate-search-truncated":
      return "The search reached its limit before finding a complete arrangement. This style may still be possible.";
    case "no-eligible-candidates":
      return "No complete arrangement was found for this style and guitar setup.";
    case "incompatible-power-reduction":
      return "This progression cannot be reduced to power chords without adding a fifth or changing an authored bass note.";
    default:
      return "An arrangement could not be generated with these settings.";
  }
};
