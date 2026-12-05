import {
  buildResolvedChordVoicingRequest,
  type ExpandedVoicing,
  type ExpandedVoicingSearch,
  expandedVoicingGeneratorVersion,
  getVoicingGuitarConfigurationKey,
  searchExpandedChordVoicings,
} from "@/features/voicings";
import { createBoundedCache, freezeOwned } from "./cache";
import { optimizeCandidateGraph } from "./optimize";
import { arrangementPolicies, arrangementPolicyVersion } from "./policies";
import { scoreArrangementGrip, scoreArrangementTransition } from "./scoring";
import { reduceChordToPower } from "./transform";
import type {
  ArrangementMetrics,
  ArrangementRequest,
  ArrangementResult,
  ArrangementSearch,
  CandidateDiagnostic,
  ResolvedArrangement,
} from "./types";

export const arrangementGeneratorVersion = "progression-arrangement-v1";
const maxSteps = 8;
const maxResults = 4;

const shapeProfile = (voicing: ExpandedVoicing): string =>
  JSON.stringify([
    Math.floor((voicing.baseFret - 1) / 4),
    voicing.strings
      .filter(({ kind }) => kind !== "muted")
      .map(({ stringIndex }) => stringIndex),
    voicing.bass?.role,
    voicing.registeredPitches?.at(-1),
    voicing.barre?.map(({ fromStringIndex, toStringIndex }) => [
      fromStringIndex,
      toStringIndex,
    ]),
  ]);

const isDistinct = (
  first: readonly string[],
  second: readonly string[],
): boolean =>
  first.filter((profile, i) => profile !== second[i]).length >=
  Math.max(2, Math.ceil(first.length / 2));

type CachedArrangement = Omit<
  Extract<ArrangementResult, { status: "available" }>,
  "metrics"
>;

export const createArrangementEngine = ({
  candidateCacheSize = 64,
  arrangementCacheSize = 12,
}: {
  candidateCacheSize?: number;
  arrangementCacheSize?: number;
} = {}) => {
  const candidateCache = createBoundedCache<ExpandedVoicingSearch>(
    candidateCacheSize,
    128,
  );
  const arrangementCache = createBoundedCache<CachedArrangement>(
    arrangementCacheSize,
    24,
  );

  const generate = ({
    progression,
    guitar,
    policyId,
    maxArrangements = 3,
  }: ArrangementRequest): ArrangementResult => {
    const counters = {
      candidateSearches: 0,
      requestReuses: 0,
      candidateCacheHits: 0,
      arrangementCacheHit: false,
      candidateMs: 0,
      optimizationMs: 0,
    } satisfies ArrangementMetrics;
    const diagnostics: CandidateDiagnostic[] = [];
    const search = (): ArrangementSearch => ({
      truncated: diagnostics.some((item) => item.truncated),
      candidateScope: "bounded-shortlists",
      steps: diagnostics,
    });
    const failure = (
      status: "invalid" | "unsupported" | "unavailable" | "incomplete-search",
      reason: Extract<ArrangementResult, { reason: string }>["reason"],
      stepId?: string,
    ): ArrangementResult =>
      freezeOwned({
        status,
        reason,
        stepId,
        search: search(),
        metrics: counters,
      });
    const { template, tonic, selectedScale } = progression;
    const { form } = template;
    const ids = progression.steps.map(({ id }) => id);
    if (
      ids.length < 2 ||
      ids.length > maxSteps ||
      new Set(ids).size !== ids.length ||
      (form !== "loop" && form !== "sequence") ||
      progression.steps.some(
        ({ id, durationBeats }) =>
          !id.trim() || !Number.isFinite(durationBeats) || durationBeats <= 0,
      ) ||
      !Number.isFinite(
        progression.steps.reduce((sum, step) => sum + step.durationBeats, 0),
      )
    ) {
      return failure("invalid", "invalid-progression");
    }
    if (
      !Number.isInteger(maxArrangements) ||
      maxArrangements < 1 ||
      maxArrangements > maxResults
    ) {
      return failure("invalid", "invalid-result-limit");
    }
    if (!Object.hasOwn(arrangementPolicies, policyId))
      return failure("unsupported", "unknown-policy");
    const policy = arrangementPolicies[policyId];
    if (
      policy.requiresRegister &&
      guitar.registeredTuning.status !== "verified"
    ) {
      return failure("unsupported", "register-required");
    }

    const source = {
      id: template.id,
      slug: template.slug,
      title: template.title,
      tonic,
      selectedScale,
    };
    const guitarFingerprint = getVoicingGuitarConfigurationKey(guitar);
    const version = [
      arrangementGeneratorVersion,
      expandedVoicingGeneratorVersion,
      arrangementPolicyVersion,
      policyId,
    ];
    const progressionKey = JSON.stringify([source, form, progression.steps]);
    const arrangementKey = JSON.stringify([
      version,
      guitarFingerprint,
      progressionKey,
      maxArrangements,
    ]);
    const cached = arrangementCache.get(arrangementKey);
    if (cached)
      return freezeOwned({
        ...cached,
        metrics: { ...counters, arrangementCacheHit: true },
      });

    const prepared = progression.steps.map((step) => ({
      step,
      chord:
        policy.transformation === "power-reduction"
          ? reduceChordToPower(step.chord, tonic, selectedScale)
          : step.chord,
    }));
    const cannotTransform = prepared.find(({ chord }) => !chord);
    if (cannotTransform)
      return failure(
        "unavailable",
        "incompatible-power-reduction",
        cannotTransform.step.id,
      );

    const local = new Map<string, ExpandedVoicingSearch>();
    const layers = prepared.map(({ step, chord }) => {
      // All undefined transformations were handled before searching.
      const resolved = chord ?? step.chord;
      const request = buildResolvedChordVoicingRequest(resolved, guitar);
      const voicingPolicy =
        policy.voicing.bass === "root" && resolved.bass
          ? { ...policy.voicing, bass: "any" as const }
          : policy.voicing;
      const key = JSON.stringify([
        expandedVoicingGeneratorVersion,
        arrangementPolicyVersion,
        guitarFingerprint,
        voicingPolicy,
        request,
      ]);
      let result = local.get(key);
      if (result) {
        counters.requestReuses++;
      } else {
        result = candidateCache.get(key);
        if (result) {
          counters.candidateCacheHits++;
        } else {
          const start = performance.now();
          result = freezeOwned(
            searchExpandedChordVoicings(request, voicingPolicy),
          );
          counters.candidateMs += performance.now() - start;
          counters.candidateSearches++;
          if (!result.truncated || result.voicings.length)
            candidateCache.set(key, result);
        }
        local.set(key, result);
      }
      diagnostics.push({
        stepId: step.id,
        candidateCount: result.voicings.length,
        truncated: result.truncated,
        visitedNodes: result.visitedNodes,
        effectiveFretRange: result.effectiveFretRange,
        unavailableReason: result.unavailableReason,
      });
      return {
        step,
        chord: resolved,
        candidates: result.voicings,
      };
    });
    const invalid = diagnostics.find(
      (item) =>
        item.unavailableReason === "invalid-request" ||
        item.unavailableReason === "invalid-policy",
    );
    if (invalid)
      return invalid.unavailableReason === "invalid-policy"
        ? failure("unsupported", "invalid-voicing-policy", invalid.stepId)
        : failure("invalid", "invalid-voicing-request", invalid.stepId);
    const noRegister = diagnostics.find(
      (item) => item.unavailableReason === "register-required",
    );
    if (noRegister)
      return failure("unsupported", "register-required", noRegister.stepId);
    // A budget-complete empty layer blocks every possible path, even if a
    // different layer hit its budget. Otherwise a miss remains inconclusive.
    const empty = diagnostics.find(
      (item) => !item.candidateCount && !item.truncated,
    );
    if (empty)
      return failure("unavailable", "no-eligible-candidates", empty.stepId);
    const incomplete = diagnostics.find((item) => !item.candidateCount);
    if (incomplete)
      return failure(
        "incomplete-search",
        "candidate-search-truncated",
        incomplete.stepId,
      );

    const optimizationStart = performance.now();
    const weights = policy.weights;
    const edgeMatrix = (
      from: readonly ExpandedVoicing[],
      to: readonly ExpandedVoicing[],
    ) =>
      from.map((a) => to.map((b) => scoreArrangementTransition(a, b, weights)));
    const edges = layers
      .slice(1)
      .map(({ candidates }, i) => edgeMatrix(layers[i].candidates, candidates));
    const closure =
      form === "loop"
        ? edgeMatrix(layers[layers.length - 1].candidates, layers[0].candidates)
        : undefined;
    const paths = optimizeCandidateGraph({
      grips: layers.map(({ candidates }) => {
        const maxVoices = Math.max(
          ...candidates.map(
            (candidate) =>
              candidate.strings.filter(({ kind }) => kind !== "muted").length,
          ),
        );
        return candidates.map((candidate) =>
          scoreArrangementGrip(candidate, maxVoices, weights),
        );
      }),
      transitions: edges.map((matrix) =>
        matrix.map((row) => row.map(({ cost }) => cost)),
      ),
      closure: closure?.map((row) => row.map(({ cost }) => cost)),
    });

    const arrangementSearch = search();
    const limitations = [
      "Paths are optimized over bounded voicing shortlists.",
      "Fingering validation uses a conservative model. Hand comfort is unverified.",
      ...(arrangementSearch.truncated
        ? ["At least one voicing search reached its node budget."]
        : []),
      ...(guitar.registeredTuning.status !== "verified"
        ? [
            "Pitch-class-only tuning. No MIDI voice movement or pitched playback.",
          ]
        : []),
    ];
    const keptProfiles: (readonly string[])[] = [];
    const arrangements: ResolvedArrangement[] = [];
    for (const path of paths) {
      const grips = path.indices.map(
        (index, step) => layers[step].candidates[index],
      );
      const profile = grips.map(shapeProfile);
      if (!keptProfiles.every((other) => isDistinct(profile, other))) continue;
      keptProfiles.push(profile);
      const steps = layers.map(({ step, chord }, index) => ({
        id: step.id,
        durationBeats: step.durationBeats,
        originalChord: structuredClone(step.chord),
        chord: structuredClone(chord),
        removedTones:
          chord === step.chord
            ? []
            : step.chord.tones
                .filter(
                  ({ pitchClass }) => !chord.pitchClasses.includes(pitchClass),
                )
                .map(({ role, name, pitchClass }) => ({
                  role,
                  name,
                  pitchClass,
                })),
        voicing: grips[index],
      }));
      const transitions = edges.map((matrix, i) => ({
        ...matrix[path.indices[i]][path.indices[i + 1]],
        fromStepId: steps[i].id,
        toStepId: steps[i + 1].id,
        closesLoop: false,
      }));
      if (closure) {
        const last = steps.length - 1;
        transitions.push({
          ...closure[path.indices[last]][path.indices[0]],
          fromStepId: steps[last].id,
          toStepId: steps[0].id,
          closesLoop: true,
        });
      }
      arrangements.push({
        id: JSON.stringify([
          version,
          guitarFingerprint,
          [source.id, tonic, selectedScale, form],
          steps.map(({ id, durationBeats, originalChord, voicing }) => [
            id,
            durationBeats,
            originalChord.formula.id,
            originalChord.name,
            voicing.signature,
          ]),
        ]),
        source,
        form,
        policyId,
        policyVersion: arrangementPolicyVersion,
        arrangementVersion: arrangementGeneratorVersion,
        voicingVersion: expandedVoicingGeneratorVersion,
        guitarFingerprint,
        harmony: steps.some(
          (step) => step.chord.formula.id !== step.originalChord.formula.id,
        )
          ? "transformed"
          : "preserved",
        steps,
        transitions,
        cost: path.cost,
        search: arrangementSearch,
        limitations,
      });
      if (arrangements.length === maxArrangements) break;
    }

    const outcome = freezeOwned({
      status: "available" as const,
      arrangements,
      search: arrangementSearch,
    });
    counters.optimizationMs = performance.now() - optimizationStart;
    arrangementCache.set(arrangementKey, outcome);
    return freezeOwned({ ...outcome, metrics: counters });
  };

  return {
    generate,
    clearCaches: () => {
      candidateCache.clear();
      arrangementCache.clear();
    },
  };
};

/** Stateless convenience for a single on-demand request. */
export const generateProgressionArrangements = (
  request: ArrangementRequest,
): ArrangementResult =>
  createArrangementEngine({
    candidateCacheSize: 0,
    arrangementCacheSize: 0,
  }).generate(request);
