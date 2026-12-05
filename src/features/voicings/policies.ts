import type { PitchClass } from "@/helpers/typesHelpers";
import type { PlayableVoicing, VoicingToneRole } from "./types";

export type VoicingFamily =
  | "traditional-open"
  | "movable-full"
  | "barre"
  | "power"
  | "compact-triad"
  | "triad-inversion"
  | "spread-triad"
  | "drop-2"
  | "extended";

export type ExpandedVoicingPolicy = {
  readonly kind: "expanded";
  readonly minSoundingStrings: number;
  readonly maxSoundingStrings: number;
  readonly additionalRequiredRoles: readonly VoicingToneRole[];
  readonly omissions: "formula-optional" | readonly VoicingToneRole[];
  /** Maximum occurrences of each role. Unspecified roles may sound once. */
  readonly maxOccurrences: Partial<Readonly<Record<VoicingToneRole, number>>>;
  readonly bass: "any" | "root" | { readonly pitchClass: PitchClass };
  readonly fretRange: { readonly min: number; readonly max: number };
  readonly maxFrettedSpan: number;
  readonly allowOpenStrings: boolean;
  readonly maxInternalMutes: number;
  readonly requireFamily?: VoicingFamily;
  readonly fingering: "required" | "geometry-only";
  readonly prefer: {
    readonly register: "low" | "middle" | "high" | "any";
    readonly openStrings: boolean;
    readonly adjacentStrings: boolean;
    readonly family?: VoicingFamily;
  };
  readonly resultLimit: number;
};

export const compactVoicingPolicy = { kind: "compact" } as const;
export type VoicingPolicy = typeof compactVoicingPolicy | ExpandedVoicingPolicy;

export const expandedVoicingPolicy: ExpandedVoicingPolicy = {
  kind: "expanded",
  minSoundingStrings: 2,
  maxSoundingStrings: 8,
  additionalRequiredRoles: [],
  omissions: "formula-optional",
  maxOccurrences: { root: 3, third: 2, fifth: 3 },
  bass: "any",
  fretRange: { min: 0, max: 24 },
  maxFrettedSpan: 4,
  allowOpenStrings: true,
  maxInternalMutes: 2,
  fingering: "required",
  prefer: { register: "any", openStrings: false, adjacentStrings: true },
  resultLimit: 16,
};

export const expandedVoicingGeneratorVersion = "dynamic-chord-v2" as const;

export const expandedVoicingLimits = {
  maximumFret: 24,
  maximumSpan: 4,
  maximumResults: 32,
  nodesPerWindow: 6000,
  candidatesPerWindow: 64,
} as const;

export type ExpandedVoicing = PlayableVoicing & {
  generatorVersion: typeof expandedVoicingGeneratorVersion;
  families: readonly VoicingFamily[];
  feasibility: "geometry-only" | "fingering-validated";
  ergonomicStatus: "uncertain";
  frettedSpan: number;
  /** Ordered bass to treble. Available only with verified register. */
  registeredPitches?: readonly number[];
};

export type ExpandedVoicingSearch = {
  readonly visitedNodes: number;
  readonly evaluatedGrips: number;
  readonly truncated: boolean;
  readonly effectiveFretRange: ExpandedVoicingPolicy["fretRange"];
  readonly voicings: readonly ExpandedVoicing[];
  readonly unavailableReason?:
    | "invalid-request"
    | "invalid-policy"
    | "register-required"
    | "no-matching-voicing"
    | "search-budget-exhausted";
};
