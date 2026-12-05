import {
  type ExpandedVoicingPolicy,
  expandedVoicingPolicy,
  type VoicingFamily,
} from "@/features/voicings";

import { freezeOwned } from "./cache";

export type ArrangementWeights = Readonly<{
  voices: number;
  common: number;
  bass: number;
  upper: number;
  fretShift: number;
  strings: number;
  fingers: number;
  barre: number;
  omissions: number;
  voiceDeficit: number;
  gripRank: number;
}>;

const general: ArrangementWeights = {
  voices: 1,
  common: 0.75,
  bass: 0.6,
  upper: 0.75,
  fretShift: 1.5,
  strings: 0.6,
  fingers: 0.7,
  barre: 0.35,
  omissions: 1,
  voiceDeficit: 1,
  gripRank: 0.2,
};

const strict = (
  label: string,
  family: VoicingFamily,
  options: {
    requiresRegister?: boolean;
    voicing?: Partial<ExpandedVoicingPolicy>;
    weights?: Partial<ArrangementWeights>;
  } = {},
) => ({
  label,
  requiresRegister: options.requiresRegister ?? false,
  voicing: {
    ...expandedVoicingPolicy,
    ...options.voicing,
    requireFamily: family,
  },
  weights: { ...general, ...options.weights },
  transformation: "none" as const,
});

const power = strict("Power chords", "power", {
  voicing: {
    maxSoundingStrings: 3,
    maxInternalMutes: 0,
    maxOccurrences: { root: 2 },
    bass: "root",
    prefer: { register: "low", adjacentStrings: true, openStrings: true },
  },
  weights: { bass: 1.6, fretShift: 2.4 },
});

const policies = {
  "open-position": strict("Open position", "traditional-open", {
    voicing: {
      fretRange: { min: 0, max: 4 },
      prefer: { register: "low", adjacentStrings: true, openStrings: true },
    },
    weights: { fretShift: 2, fingers: 1 },
  }),
  "movable-full": strict("Movable full chords", "movable-full", {
    voicing: { allowOpenStrings: false },
    weights: { strings: 1.4, fretShift: 2.4 },
  }),
  "validated-barre": strict("Validated barre chords", "barre", {
    weights: { barre: 0.8, fretShift: 2.4 },
  }),
  "compact-triad": strict("Compact triads", "compact-triad", {
    voicing: { minSoundingStrings: 3, maxSoundingStrings: 3 },
    weights: { strings: 1.25, upper: 1.5 },
  }),
  "smooth-voice-leading": {
    label: "Smooth voice leading (mixed grips)",
    requiresRegister: true,
    voicing: expandedVoicingPolicy,
    weights: {
      ...general,
      voices: 2.75,
      common: 1.6,
      bass: 1.75,
      upper: 2,
      voiceDeficit: 1.3,
    },
    transformation: "none" as const,
  },
  "spread-triad": strict("Spread triads", "spread-triad", {
    requiresRegister: true,
    voicing: { minSoundingStrings: 3, maxSoundingStrings: 3 },
    weights: { upper: 1.6, fingers: 1.1 },
  }),
  "drop-2": strict("Drop 2 sevenths", "drop-2", {
    requiresRegister: true,
    voicing: { minSoundingStrings: 4, maxSoundingStrings: 4 },
    weights: { voices: 2, upper: 1.75, common: 1.25 },
  }),
  extended: strict("Extended chords", "extended", {
    weights: { omissions: 1.5, fingers: 1, fretShift: 1.8 },
  }),
  power,
  "reduce-to-power": {
    ...power,
    label: "Power-chord reduction (changes harmony)",
    transformation: "power-reduction" as const,
  },
} satisfies Record<
  string,
  {
    label: string;
    requiresRegister: boolean;
    voicing: ExpandedVoicingPolicy;
    weights: ArrangementWeights;
    transformation: "none" | "power-reduction";
  }
>;

export type ArrangementPolicyId = keyof typeof policies;
export const arrangementPolicyVersion = 1 as const;
export const arrangementPolicies = freezeOwned(
  structuredClone(policies),
) as Readonly<{
  [Id in ArrangementPolicyId]: Readonly<(typeof policies)[Id]>;
}>;
