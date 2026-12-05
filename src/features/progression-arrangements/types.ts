import type {
  ProgressionForm,
  ResolvedChord,
  ResolvedProgression,
} from "@/features/progressions";
import type {
  ExpandedVoicing,
  ExpandedVoicingSearch,
  VoicingGuitarContext,
} from "@/features/voicings";
import type { ArrangementPolicyId } from "./policies";

export type ArrangementRequest = Readonly<{
  progression: Readonly<ResolvedProgression>;
  guitar: Readonly<VoicingGuitarContext>;
  policyId: ArrangementPolicyId;
  /** Number of distinctly different paths requested, from one through four. */
  maxArrangements?: number;
}>;

export type ToneRemoval = Readonly<
  Pick<ResolvedChord["tones"][number], "role" | "name" | "pitchClass">
>;

export type ArrangementStep = Readonly<{
  id: string;
  durationBeats: number;
  originalChord: Readonly<ResolvedChord>;
  chord: Readonly<ResolvedChord>;
  removedTones: readonly ToneRemoval[];
  voicing: Readonly<ExpandedVoicing>;
}>;

export type VoiceMatch = Readonly<{ fromMidi: number; toMidi: number }>;
export type MusicalMovement = Readonly<{
  matches: readonly VoiceMatch[];
  retainedVoices: number;
  meanVoiceMovement: number;
  unmatchedVoices: number;
  bassMovement: number;
  upperMovement: number;
}>;

export type PhysicalMovement = Readonly<{
  fretShift: number;
  changedStrings: number;
  voiceCountChange: number;
}>;

export type TransitionScore = Readonly<{
  musical: MusicalMovement | null;
  physical: PhysicalMovement;
  cost: number;
}>;

export type ArrangementTransition = TransitionScore &
  Readonly<{
    fromStepId: string;
    toStepId: string;
    closesLoop: boolean;
  }>;

export type CandidateDiagnostic = Readonly<{
  stepId: string;
  candidateCount: number;
  truncated: boolean;
  visitedNodes: number;
  effectiveFretRange: ExpandedVoicingSearch["effectiveFretRange"];
  unavailableReason?: ExpandedVoicingSearch["unavailableReason"];
}>;

export type ArrangementSearch = Readonly<{
  truncated: boolean;
  /** Optimization is limited to the returned voicing shortlists. */
  candidateScope: "bounded-shortlists";
  steps: readonly CandidateDiagnostic[];
}>;

export type ResolvedArrangement = Readonly<{
  id: string;
  source: Readonly<{
    id: string;
    slug: string;
    title: string;
    tonic: ResolvedProgression["tonic"];
    selectedScale: ResolvedProgression["selectedScale"];
  }>;
  form: ProgressionForm;
  policyId: ArrangementPolicyId;
  policyVersion: number;
  arrangementVersion: string;
  voicingVersion: ExpandedVoicing["generatorVersion"];
  guitarFingerprint: string;
  harmony: "preserved" | "transformed";
  steps: readonly ArrangementStep[];
  transitions: readonly ArrangementTransition[];
  cost: number;
  search: ArrangementSearch;
  limitations: readonly string[];
}>;

export type ArrangementMetrics = Readonly<{
  candidateSearches: number;
  requestReuses: number;
  candidateCacheHits: number;
  arrangementCacheHit: boolean;
  candidateMs: number;
  optimizationMs: number;
}>;

type ArrangementOutcome =
  | Readonly<{
      status: "available";
      arrangements: readonly ResolvedArrangement[];
    }>
  | Readonly<{
      status: "invalid" | "unsupported" | "unavailable" | "incomplete-search";
      reason:
        | "invalid-progression"
        | "unknown-policy"
        | "invalid-result-limit"
        | "register-required"
        | "incompatible-power-reduction"
        | "no-eligible-candidates"
        | "candidate-search-truncated"
        | "invalid-voicing-request"
        | "invalid-voicing-policy";
      stepId?: string;
    }>;

export type ArrangementResult = ArrangementOutcome &
  Readonly<{
    search: ArrangementSearch;
    metrics: ArrangementMetrics;
  }>;
