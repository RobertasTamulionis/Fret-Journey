import { normalizePitchClass } from "@/helpers/musicTheory";
import type { PitchClass } from "@/helpers/typesHelpers";
import { classifyVoicingFamilies } from "./families";
import {
  findVoicingFingering,
  getFrettedGeometry,
  isFrettedGeometryFeasible,
} from "./fingering";
import {
  compactVoicingPolicy,
  type ExpandedVoicing,
  type ExpandedVoicingPolicy,
  type ExpandedVoicingSearch,
  expandedVoicingGeneratorVersion,
  expandedVoicingLimits,
  type VoicingPolicy,
} from "./policies";
import type {
  ChordVoicingRequest,
  ChordVoicingTone,
  PlayableVoicing,
  VoicingDifficulty,
  VoicingStringState,
} from "./types";

export const chordVoicingGeneratorVersion = "dynamic-chord-v1" as const;
export const chordVoicingMaximumFret = 12;
export const chordVoicingPreferredMaximumFretSpan = 4;
export const chordVoicingMaximumFretSpan = 11;
export const chordVoicingResultLimit = 16;

export const getEffectiveVoicingMaximumFret = (fretCount: number): number =>
  Math.min(fretCount, chordVoicingMaximumFret);

type ToneCandidate = {
  fret: number;
  midi?: number;
  openMidi?: number;
  openPitchClass: PitchClass;
  stringIndex: number;
  tone: ChordVoicingTone;
};

const getDifficulty = (
  baseFret: number,
  fretSpan: number,
  internalMutedStringCount: number,
  hasOpenString: boolean,
): VoicingDifficulty => {
  const score =
    Math.max(baseFret, 1) +
    fretSpan * 2 +
    internalMutedStringCount * 3 -
    (hasOpenString ? 1 : 0);

  if (baseFret <= 5 && fretSpan <= 3 && internalMutedStringCount === 0) {
    return { label: "easy", score };
  }

  if (baseFret <= 9 && fretSpan <= chordVoicingPreferredMaximumFretSpan) {
    return { label: "moderate", score };
  }

  return { label: "advanced", score };
};

const isPitchClass = (value: number): value is PitchClass =>
  Number.isInteger(value) && value >= 0 && value <= 11;

const isValidRequest = (
  request: ChordVoicingRequest,
  compact: boolean,
): boolean => {
  if (
    (compact && request.voicingSupport === "theory-only") ||
    (!compact && ![6, 7, 8].includes(request.stringCount)) ||
    !Number.isInteger(request.fretCount) ||
    request.fretCount < 0 ||
    request.tones.length === 0 ||
    (compact && request.tones.length > request.stringCount) ||
    request.tuning.length !== request.stringCount ||
    !request.tuning.every(isPitchClass) ||
    !isPitchClass(request.rootPitchClass)
  ) {
    return false;
  }

  const uniquePitchClasses = new Set(
    request.tones.map(({ pitchClass }) => pitchClass),
  );
  const uniqueRoles = new Set(request.tones.map(({ role }) => role));

  if (
    uniquePitchClasses.size !== request.tones.length ||
    uniqueRoles.size !== request.tones.length ||
    request.tones.filter(({ role }) => role === "root").length !== 1 ||
    !request.tones.some(
      ({ pitchClass, role }) =>
        role === "root" && pitchClass === request.rootPitchClass,
    ) ||
    !request.tones.every(({ pitchClass }) => isPitchClass(pitchClass)) ||
    (request.bassPitchClass !== undefined &&
      !request.tones.some(
        ({ pitchClass }) => pitchClass === request.bassPitchClass,
      ))
  ) {
    return false;
  }

  if (request.registeredOpenMidi == null) {
    return true;
  }

  return (
    request.registeredOpenMidi.length === request.stringCount &&
    request.registeredOpenMidi.every(
      (midi, stringIndex) =>
        Number.isInteger(midi) &&
        (compact || (midi >= 0 && midi <= 127)) &&
        normalizePitchClass(midi) === request.tuning[stringIndex],
    )
  );
};

const getMatchingFrets = (
  openPitchClass: PitchClass,
  tonePitchClass: PitchClass,
  firstFret: number,
  lastFret: number,
): number[] =>
  Array.from(
    { length: lastFret - firstFret + 1 },
    (_, index) => firstFret + index,
  ).filter(
    (fret) => normalizePitchClass(openPitchClass + fret) === tonePitchClass,
  );

const buildSignature = (
  stringCount: number,
  states: VoicingStringState[],
): string =>
  `${stringCount}:${states
    .map((state) =>
      state.kind === "muted" ? "x" : `${state.fret}-${state.role}`,
    )
    .join(":")}`;

const getInternalMutedStringCount = (
  selected: readonly ToneCandidate[],
): number => {
  const soundedIndexes = selected
    .map(({ stringIndex }) => stringIndex)
    .sort((first, second) => first - second);
  const first = soundedIndexes[0];
  const last = soundedIndexes.at(-1);

  if (first === undefined || last === undefined) {
    return 0;
  }

  return last - first + 1 - soundedIndexes.length;
};

const getBass = (
  selected: readonly ToneCandidate[],
): PlayableVoicing["bass"] => {
  if (selected.some(({ midi }) => midi === undefined)) {
    return undefined;
  }

  const bass = selected.reduce((lowest, candidate) =>
    (candidate.midi as number) < (lowest.midi as number) ? candidate : lowest,
  );

  return {
    midi: bass.midi as number,
    noteName: bass.tone.name,
    pitchClass: bass.tone.pitchClass,
    role: bass.tone.role,
  };
};

const getUnregisteredAuthoredBassCandidate = (
  selected: readonly ToneCandidate[],
  bassPitchClass: PitchClass,
): ToneCandidate | undefined =>
  selected.find(({ tone }) => tone.pitchClass === bassPitchClass);

const buildRank = (
  selected: readonly ToneCandidate[],
  bass: PlayableVoicing["bass"],
  rootPitchClass: PitchClass,
  authoredBassPitchClass?: PitchClass,
): number => {
  const frets = selected.map(({ fret }) => fret);
  const baseFret = Math.min(...frets);
  const fretSpan = Math.max(...frets) - baseFret;
  const internalMutedStringCount = getInternalMutedStringCount(selected);
  const stringIndexes = selected.map(({ stringIndex }) => stringIndex);
  const highestUsedStringIndex = Math.min(...stringIndexes);
  const lowestUsedStringIndex = Math.max(...stringIndexes);
  const hasOpenString = frets.includes(0);
  const bassPenalty = bass
    ? bass.pitchClass === (authoredBassPitchClass ?? rootPitchClass)
      ? 0
      : 1
    : authoredBassPitchClass === undefined
      ? 0
      : (() => {
          const authoredBassCandidate = getUnregisteredAuthoredBassCandidate(
            selected,
            authoredBassPitchClass,
          );
          return authoredBassCandidate?.stringIndex === lowestUsedStringIndex
            ? 0
            : 1;
        })();

  return (
    bassPenalty * 1_000_000 +
    internalMutedStringCount * 100_000 +
    fretSpan * 10_000 +
    baseFret * 100 +
    (hasOpenString ? 0 : 10) +
    highestUsedStringIndex
  );
};

const buildVoicing = (
  request: ChordVoicingRequest,
  selected: readonly ToneCandidate[],
  physicalBass = false,
): PlayableVoicing | undefined => {
  const bass = getBass(selected);

  if (
    request.bassPitchClass !== undefined &&
    bass !== undefined &&
    bass.pitchClass !== request.bassPitchClass
  ) {
    return undefined;
  }

  if (request.bassPitchClass !== undefined && bass === undefined) {
    const authoredBassCandidate = getUnregisteredAuthoredBassCandidate(
      selected,
      request.bassPitchClass,
    );
    const lowestUsedStringIndex = Math.max(
      ...selected.map(({ stringIndex }) => stringIndex),
    );

    if (
      physicalBass
        ? selected.find(
            ({ stringIndex }) => stringIndex === lowestUsedStringIndex,
          )?.tone.pitchClass !== request.bassPitchClass
        : authoredBassCandidate?.stringIndex !== lowestUsedStringIndex
    ) {
      return undefined;
    }
  }

  const selectedByString = new Map(
    selected.map((candidate) => [candidate.stringIndex, candidate]),
  );
  const strings: VoicingStringState[] = request.tuning.map(
    (openPitchClass, stringIndex) => {
      const candidate = selectedByString.get(stringIndex);
      const openMidi = request.registeredOpenMidi?.[stringIndex];

      if (!candidate) {
        return {
          kind: "muted",
          ...(openMidi === undefined ? {} : { openMidi }),
          openPitchClass,
          stringIndex,
        };
      }

      const sounding = {
        ...(candidate.midi === undefined ? {} : { midi: candidate.midi }),
        noteName: candidate.tone.name,
        ...(openMidi === undefined ? {} : { openMidi }),
        openPitchClass,
        pitchClass: candidate.tone.pitchClass,
        role: candidate.tone.role,
        stringIndex,
      };

      return candidate.fret === 0
        ? ({ ...sounding, fret: 0, kind: "open" } as const)
        : ({ ...sounding, fret: candidate.fret, kind: "fretted" } as const);
    },
  );
  const frets = selected.map(({ fret }) => fret);
  const baseFret = Math.min(...frets);
  const fretSpan = Math.max(...frets) - baseFret;
  const internalMutedStringCount = getInternalMutedStringCount(selected);
  const signature = buildSignature(request.stringCount, strings);

  return {
    ...(request.bassPitchClass === undefined
      ? {}
      : { authoredBassPitchClass: request.bassPitchClass }),
    baseFret,
    ...(bass === undefined ? {} : { bass }),
    chordName: request.chordName,
    difficulty: getDifficulty(
      baseFret,
      fretSpan,
      internalMutedStringCount,
      frets.includes(0),
    ),
    doublings: [],
    fretSpan,
    generatorVersion: chordVoicingGeneratorVersion,
    omissions: [],
    rank: physicalBass
      ? 0
      : buildRank(
          selected,
          bass,
          request.rootPitchClass,
          request.bassPitchClass,
        ),
    registerStatus:
      request.registeredOpenMidi == null ? "pitch-class-only" : "verified",
    requiredTones: request.tones
      .filter(({ required }) => required)
      .map(({ role }) => role),
    signature,
    stringCount: request.stringCount,
    strings,
    toneRoles: request.tones.map(({ role }) => role),
  };
};

const getCandidateOptions = (
  request: ChordVoicingRequest,
  tone: ChordVoicingTone,
  firstFret: number,
  lastFret: number,
): ToneCandidate[] =>
  request.tuning.flatMap((openPitchClass, stringIndex) => {
    const openMidi = request.registeredOpenMidi?.[stringIndex];

    return getMatchingFrets(
      openPitchClass,
      tone.pitchClass,
      firstFret,
      lastFret,
    ).map((fret) => ({
      fret,
      ...(openMidi === undefined ? {} : { midi: openMidi + fret, openMidi }),
      openPitchClass,
      stringIndex,
      tone,
    }));
  });

const collectVoicings = (
  request: ChordVoicingRequest,
  maximumFretSpan: number,
): Map<string, PlayableVoicing> => {
  const results = new Map<string, PlayableVoicing>();

  const maximumFret = getEffectiveVoicingMaximumFret(request.fretCount);
  for (let firstFret = 0; firstFret <= maximumFret; firstFret++) {
    const lastFret = Math.min(maximumFret, firstFret + maximumFretSpan);
    const candidateSets = request.tones
      .map((tone) => ({
        candidates: getCandidateOptions(request, tone, firstFret, lastFret),
        tone,
      }))
      .sort(
        (first, second) =>
          first.candidates.length - second.candidates.length ||
          first.tone.role.localeCompare(second.tone.role),
      );

    if (candidateSets.some(({ candidates }) => candidates.length === 0)) {
      continue;
    }

    const usedStringIndexes = new Set<number>();
    const selected: ToneCandidate[] = [];
    let acceptedInWindow = 0;

    const search = (toneIndex: number): void => {
      if (acceptedInWindow >= chordVoicingResultLimit) {
        return;
      }

      if (toneIndex === candidateSets.length) {
        const voicing = buildVoicing(request, selected);

        if (voicing) {
          const existing = results.get(voicing.signature);

          if (!existing || voicing.rank < existing.rank) {
            results.set(voicing.signature, voicing);
          }
          acceptedInWindow += 1;
        }
        return;
      }

      const candidateSet = candidateSets[toneIndex];

      for (const candidate of candidateSet.candidates) {
        if (usedStringIndexes.has(candidate.stringIndex)) {
          continue;
        }

        usedStringIndexes.add(candidate.stringIndex);
        selected.push(candidate);
        search(toneIndex + 1);
        selected.pop();
        usedStringIndexes.delete(candidate.stringIndex);

        if (acceptedInWindow >= chordVoicingResultLimit) {
          return;
        }
      }
    };

    search(0);
  }

  return results;
};

export const generateChordVoicings = (
  request: ChordVoicingRequest,
  policy: VoicingPolicy = compactVoicingPolicy,
): PlayableVoicing[] => {
  if (policy.kind === "expanded")
    return [...searchExpandedChordVoicings(request, policy).voicings];
  if (!isValidRequest(request, true)) {
    return [];
  }

  const preferredResults = collectVoicings(
    request,
    chordVoicingPreferredMaximumFretSpan,
  );
  const results =
    preferredResults.size > 0
      ? preferredResults
      : collectVoicings(request, chordVoicingMaximumFretSpan);

  return [...results.values()]
    .sort(
      (first, second) =>
        first.rank - second.rank ||
        first.signature.localeCompare(second.signature),
    )
    .slice(0, chordVoicingResultLimit);
};

const positiveInteger = (value: number, max: number) =>
  Number.isInteger(value) && value > 0 && value <= max;
const nonnegativeInteger = (value: number, max: number) =>
  value === 0 || positiveInteger(value, max);

const isValidExpandedPolicy = (policy: ExpandedVoicingPolicy): boolean =>
  positiveInteger(policy.minSoundingStrings, 8) &&
  positiveInteger(policy.maxSoundingStrings, 8) &&
  policy.minSoundingStrings <= policy.maxSoundingStrings &&
  nonnegativeInteger(policy.fretRange.min, expandedVoicingLimits.maximumFret) &&
  nonnegativeInteger(policy.fretRange.max, expandedVoicingLimits.maximumFret) &&
  policy.fretRange.min <= policy.fretRange.max &&
  nonnegativeInteger(
    policy.maxFrettedSpan,
    expandedVoicingLimits.maximumSpan,
  ) &&
  nonnegativeInteger(policy.maxInternalMutes, 7) &&
  positiveInteger(policy.resultLimit, expandedVoicingLimits.maximumResults) &&
  (policy.requireFamily !== "barre" || policy.fingering === "required") &&
  Object.values(policy.maxOccurrences).every((value) =>
    positiveInteger(value, 8),
  ) &&
  (typeof policy.bass !== "object" || isPitchClass(policy.bass.pitchClass));

const expandedRank = (
  voicing: ExpandedVoicing,
  policy: ExpandedVoicingPolicy,
  internalMutes: number,
  targetMidi: number | undefined,
): number => {
  const register = voicing.registeredPitches;
  const registerDistance =
    targetMidi === undefined || !register?.length
      ? 0
      : Math.abs(
          register.reduce((sum, note) => sum + note, 0) / register.length -
            targetMidi,
        );
  const openCount = voicing.strings.filter(
    ({ kind }) => kind === "open",
  ).length;
  const fingerCount = new Set(voicing.fingers?.map(({ finger }) => finger))
    .size;
  const barreSpan =
    voicing.barre?.reduce(
      (sum, barre) => sum + barre.toStringIndex - barre.fromStringIndex,
      0,
    ) ?? 0;
  return (
    voicing.omissions.length * 5 +
    voicing.frettedSpan * 4 +
    fingerCount * 2 +
    barreSpan +
    internalMutes * (policy.prefer.adjacentStrings ? 6 : 1) +
    registerDistance * 1.5 -
    (policy.prefer.openStrings ? openCount * 2 : 0) +
    (policy.prefer.family && !voicing.families.includes(policy.prefer.family)
      ? 12
      : 0)
  );
};

const compareVoicings = (a: PlayableVoicing, b: PlayableVoicing): number =>
  a.rank - b.rank || a.signature.localeCompare(b.signature);

// Bound the shortlist from each window, retaining at least the top member of
// every represented voice count, bass and family combination up to the cap.
const shortlistWindow = (voicings: ExpandedVoicing[]): ExpandedVoicing[] => {
  const ordered = voicings.sort(compareVoicings);
  const firstByGroup = new Map<string, ExpandedVoicing>();
  for (const voicing of ordered) {
    const count = voicing.strings.filter(({ kind }) => kind !== "muted").length;
    const key = `${count}:${voicing.bass?.role ?? "-"}:${voicing.families.join(",")}`;
    if (!firstByGroup.has(key)) firstByGroup.set(key, voicing);
  }
  return [...new Set([...firstByGroup.values(), ...ordered])].slice(
    0,
    expandedVoicingLimits.candidatesPerWindow,
  );
};

const diversityFeatures = (voicing: ExpandedVoicing): string[] => {
  const sounding = voicing.strings.filter(({ kind }) => kind !== "muted");
  const position = getFrettedGeometry(
    voicing.strings.map((state) =>
      state.kind === "muted" ? null : state.fret,
    ),
  ).firstFret;
  const pitches = voicing.registeredPitches;
  return [
    `position:${Math.floor(position / 4)}`,
    `strings:${sounding.map(({ stringIndex }) => stringIndex).join(",")}`,
    `voices:${sounding.length}`,
    ...voicing.families.map((family) => `family:${family}`),
    ...(voicing.bass && pitches
      ? [
          `bass:${voicing.bass.role}`,
          `register:${Math.floor(pitches[pitches.length - 1] / 8)}`,
        ]
      : []),
  ];
};

const selectDiverseVoicings = (
  voicings: ExpandedVoicing[],
  limit: number,
): ExpandedVoicing[] => {
  const remaining = voicings.sort(compareVoicings).map((voicing) => ({
    voicing,
    features: diversityFeatures(voicing),
  }));
  const seen = new Map<string, number>();
  const result: ExpandedVoicing[] = [];
  while (remaining.length > 0 && result.length < limit) {
    let bestIndex = 0;
    let bestScore = Infinity;
    for (const [index, { voicing, features }] of remaining.entries()) {
      const score =
        voicing.rank +
        features.reduce(
          (sum, key) => sum + Math.min(4, seen.get(key) ?? 0) * 3,
          0,
        );
      if (score < bestScore) {
        bestIndex = index;
        bestScore = score;
      }
    }
    const [{ voicing, features }] = remaining.splice(bestIndex, 1);
    result.push(voicing);
    for (const key of features) seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  return result;
};

export const searchExpandedChordVoicings = (
  request: ChordVoicingRequest,
  policy: ExpandedVoicingPolicy,
): ExpandedVoicingSearch => {
  const effectiveFretRange = {
    min: policy.fretRange.min,
    max: Math.min(
      request.fretCount,
      policy.fretRange.max,
      expandedVoicingLimits.maximumFret,
    ),
  };
  let visitedNodes = 0;
  let evaluatedGrips = 0;
  let truncated = false;
  const unavailable = (
    unavailableReason: NonNullable<ExpandedVoicingSearch["unavailableReason"]>,
  ): ExpandedVoicingSearch => ({
    effectiveFretRange,
    visitedNodes,
    evaluatedGrips,
    truncated,
    voicings: [],
    unavailableReason,
  });

  if (!isValidRequest(request, false)) return unavailable("invalid-request");
  if (
    !isValidExpandedPolicy(policy) ||
    policy.additionalRequiredRoles.some(
      (role) => !request.tones.some((tone) => tone.role === role),
    )
  ) {
    return unavailable("invalid-policy");
  }
  const registered = request.registeredOpenMidi;
  if (
    !registered &&
    (policy.requireFamily === "drop-2" ||
      policy.requireFamily === "spread-triad" ||
      policy.requireFamily === "triad-inversion")
  ) {
    return unavailable("register-required");
  }
  if (effectiveFretRange.min > effectiveFretRange.max)
    return unavailable("no-matching-voicing");
  const policyBass =
    policy.bass === "any"
      ? undefined
      : policy.bass === "root"
        ? request.rootPitchClass
        : policy.bass.pitchClass;
  const constrainedBass = request.bassPitchClass ?? policyBass;
  if (
    constrainedBass !== undefined &&
    (!request.tones.some((tone) => tone.pitchClass === constrainedBass) ||
      (policyBass !== undefined && policyBass !== constrainedBass))
  )
    return unavailable("no-matching-voicing");

  const tones = request.tones;
  const maximumVoices = Math.min(
    policy.maxSoundingStrings,
    request.stringCount,
  );
  const required = tones.map(
    (tone) =>
      tone.required ||
      tone.pitchClass === constrainedBass ||
      policy.additionalRequiredRoles.includes(tone.role) ||
      (policy.omissions !== "formula-optional" &&
        !policy.omissions.includes(tone.role)),
  );
  const requiredMask = required.reduce(
    (mask, present, index) => (present ? mask | (1 << index) : mask),
    0,
  );
  if (
    required.filter(Boolean).length > maximumVoices ||
    policy.minSoundingStrings > maximumVoices
  )
    return unavailable("no-matching-voicing");
  const counts = tones.map(() => 0);
  const maxima = tones.map(({ role }) => policy.maxOccurrences[role] ?? 1);
  const constrainedRequest =
    constrainedBass === request.bassPitchClass
      ? request
      : { ...request, bassPitchClass: constrainedBass };
  const candidatesByString = request.tuning.map(
    (): Array<ToneCandidate & { toneIndex: number }> => [],
  );
  tones.forEach((tone, toneIndex) => {
    for (const candidate of getCandidateOptions(
      request,
      tone,
      effectiveFretRange.min,
      effectiveFretRange.max,
    )) {
      if (
        (candidate.fret > 0 || policy.allowOpenStrings) &&
        (candidate.midi === undefined || candidate.midi <= 127)
      ) {
        candidatesByString[candidate.stringIndex].push({
          ...candidate,
          toneIndex,
        });
      }
    }
  });
  for (const candidates of candidatesByString)
    candidates.sort((a, b) => a.fret - b.fret);
  const targetMidi =
    registered && policy.prefer.register !== "any"
      ? Math.min(...registered) +
        (Math.max(...registered) +
          effectiveFretRange.max -
          Math.min(...registered)) *
          { low: 0.25, middle: 0.5, high: 0.75 }[policy.prefer.register]
      : undefined;
  const results: ExpandedVoicing[] = [];
  const selected: ToneCandidate[] = [];
  const frets = request.tuning.map((): number | null => null);

  const evaluate = (window: ExpandedVoicing[], internalMutes: number): void => {
    evaluatedGrips++;
    const fingering =
      policy.fingering === "required"
        ? findVoicingFingering(
            frets,
            policy.maxFrettedSpan,
            policy.requireFamily === "barre",
          )
        : undefined;
    if (policy.fingering === "required" && !fingering) return;
    if (
      policy.fingering === "geometry-only" &&
      !isFrettedGeometryFeasible(frets, policy.maxFrettedSpan)
    )
      return;
    const base = buildVoicing(constrainedRequest, selected, true);
    if (!base) return;
    // An algorithmic bass preference is not an authored slash chord.
    if (request.bassPitchClass === undefined)
      delete base.authoredBassPitchClass;
    const { span, firstFret } = getFrettedGeometry(frets);
    const voicing: ExpandedVoicing = {
      ...base,
      ...fingering,
      generatorVersion: expandedVoicingGeneratorVersion,
      requiredTones: tones
        .filter((_, i) => required[i])
        .map(({ role }) => role),
      omissions: tones
        .filter((_, i) => counts[i] === 0)
        .map(({ role }) => role),
      doublings: tones.filter((_, i) => counts[i] > 1).map(({ role }) => role),
      baseFret: firstFret,
      difficulty: getDifficulty(
        firstFret,
        span,
        internalMutes,
        frets.includes(0),
      ),
      frettedSpan: span,
      fretSpan: span,
      families: [],
      feasibility: fingering ? "fingering-validated" : "geometry-only",
      ergonomicStatus: "uncertain",
      ...(registered
        ? {
            registeredPitches: selected
              .map((note) => note.midi as number)
              .sort((a, b) => a - b),
          }
        : {}),
    };
    voicing.families = classifyVoicingFamilies(request, voicing, span);
    if (
      policy.requireFamily &&
      !voicing.families.includes(policy.requireFamily)
    )
      return;
    voicing.rank = expandedRank(voicing, policy, internalMutes, targetMidi);
    window.push(voicing);
  };

  // A grip belongs to exactly one window, anchored at its lowest positive
  // fret. The all-open case has its own window. Open strings can coexist with
  // any other window and do not consume its fretted span.
  for (
    let anchor = effectiveFretRange.min;
    anchor <= effectiveFretRange.max;
    anchor++
  ) {
    const end =
      anchor === 0
        ? 0
        : Math.min(
            effectiveFretRange.max,
            anchor + Math.min(policy.maxFrettedSpan, anchor <= 3 ? 3 : 4),
          );
    const options = candidatesByString.map((candidates) =>
      candidates.filter(
        ({ fret }) => fret === 0 || (fret >= anchor && fret <= end),
      ),
    );
    const suffixMasks = Array<number>(options.length + 1).fill(0);
    const suffixAnchors = Array<boolean>(options.length + 1).fill(false);
    for (let s = options.length - 1; s >= 0; s--) {
      suffixMasks[s] = options[s].reduce(
        (mask, candidate) => mask | (1 << candidate.toneIndex),
        suffixMasks[s + 1],
      );
      suffixAnchors[s] =
        suffixAnchors[s + 1] || options[s].some(({ fret }) => fret === anchor);
    }
    if ((suffixMasks[0] & requiredMask) !== requiredMask || !suffixAnchors[0])
      continue;
    let nodes = 0;
    const window: ExpandedVoicing[] = [];
    const search = (
      stringIndex: number,
      present: number,
      hasAnchor: boolean,
      lastString: number,
      internalMutes: number,
    ): void => {
      if (nodes >= expandedVoicingLimits.nodesPerWindow) {
        truncated = true;
        return;
      }
      nodes++;
      if (
        (!hasAnchor && !suffixAnchors[stringIndex]) ||
        ((present | suffixMasks[stringIndex]) & requiredMask) !==
          requiredMask ||
        selected.length + options.length - stringIndex <
          policy.minSoundingStrings
      )
        return;
      if (stringIndex === options.length) {
        evaluate(window, internalMutes);
        return;
      }
      const gap = lastString < 0 ? 0 : stringIndex - lastString - 1;
      if (
        selected.length < maximumVoices &&
        internalMutes + gap <= policy.maxInternalMutes
      ) {
        for (const candidate of options[stringIndex]) {
          const { toneIndex, fret } = candidate;
          if (counts[toneIndex] >= maxima[toneIndex]) continue;
          counts[toneIndex]++;
          frets[stringIndex] = fret;
          selected.push(candidate);
          search(
            stringIndex + 1,
            present | (1 << toneIndex),
            hasAnchor || fret === anchor,
            stringIndex,
            internalMutes + gap,
          );
          selected.pop();
          frets[stringIndex] = null;
          counts[toneIndex]--;
        }
      }
      search(stringIndex + 1, present, hasAnchor, lastString, internalMutes);
    };
    search(0, 0, false, -1, 0);
    visitedNodes += nodes;
    results.push(...shortlistWindow(window));
  }
  if (results.length === 0)
    return unavailable(
      truncated ? "search-budget-exhausted" : "no-matching-voicing",
    );
  return {
    effectiveFretRange,
    visitedNodes,
    evaluatedGrips,
    truncated,
    voicings: selectDiverseVoicings(results, policy.resultLimit),
  };
};
