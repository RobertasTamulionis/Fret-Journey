import { analyzeChordTone } from "@/features/musical-context";
import {
  compareHarmonyToScale,
  getScalePitchClasses,
  type ResolvedChord,
  type ResolvedProgression,
  type ResolvedProgressionStep,
} from "@/features/progressions";
import {
  formatNoteName,
  getPitchClass,
  getPitchClassAtOffset,
  theoryScaleDefinitions,
} from "@/helpers/musicTheory";
import type { TheoryScaleName } from "@/helpers/typesHelpers";

type ScaleChoice = {
  readonly root: string;
  readonly scale: TheoryScaleName;
};

type ChordGuide = {
  readonly steps: ResolvedProgressionStep[];
  readonly scale?: ScaleChoice;
};

// Keep alternate key-wide collections close to the source framework. A fit
// across all chords is still required before recommending any of these.
const relatedCollections: Partial<Record<TheoryScaleName, TheoryScaleName[]>> =
  {
    major: ["mixolydian", "lydian"],
    lydian: ["major", "mixolydian"],
    mixolydian: ["major", "lydian"],
    minor: ["harmonic-minor", "dorian", "phrygian", "melodic-minor"],
    "harmonic-minor": ["minor", "melodic-minor", "dorian", "phrygian"],
    "melodic-minor": ["harmonic-minor", "dorian", "minor"],
    dorian: ["minor", "melodic-minor", "phrygian", "harmonic-minor"],
    phrygian: ["minor", "harmonic-minor", "dorian"],
    blues: ["mixolydian", "dorian", "minor", "major"],
    "major-blues": ["mixolydian", "major"],
  };

const getCollection = ({ root, scale }: ScaleChoice) =>
  getScalePitchClasses(root, scale);

const covers = (
  chords: readonly ResolvedChord[],
  { root, scale }: ScaleChoice,
) => compareHarmonyToScale(chords, root, scale).containsAllChordTones;

export const formatImprovisationScale = ({ root, scale }: ScaleChoice) =>
  `${formatNoteName(root)} ${theoryScaleDefinitions[scale].label}`;

const isDominant = ({ formula, source }: ResolvedChord) =>
  formula.supportsAppliedDominant &&
  (formula.id !== "major" ||
    source.appliedTo ||
    (source.root.degree === 5 && source.root.alteration === 0));

const getLocalCandidates = (
  chord: ResolvedChord,
  nextChord: ResolvedChord | undefined,
): readonly TheoryScaleName[] => {
  const { pitchClass } = chord.root;
  const hasInterval = (offset: number) =>
    analyzeChordTone(chord, getPitchClassAtOffset(pitchClass, offset))
      .isChordTone;

  if (isDominant(chord)) {
    const target = chord.source.appliedTo;
    const resolvesToMinor =
      nextChord?.root.pitchClass === getPitchClassAtOffset(pitchClass, 5) &&
      nextChord.tones.some(
        (tone) => tone.role === "third" && tone.semitones === 3,
      );
    if (resolvesToMinor || target?.romanCase === "lower" || hasInterval(1)) {
      return ["phrygian-dominant", "mixolydian"];
    }
    return ["mixolydian", "phrygian-dominant"];
  }
  if (chord.formula.id === "power5") return [];
  if (hasInterval(3) && !hasInterval(7)) return ["locrian"];
  if (hasInterval(3)) {
    return ["minor", "dorian", "phrygian", "harmonic-minor", "melodic-minor"];
  }
  if (hasInterval(4)) return ["major", "lydian", "mixolydian"];
  return ["mixolydian", "major", "dorian", "phrygian"];
};

const chooseLocalScale = (
  chord: ResolvedChord,
  nextChord: ResolvedChord | undefined,
  framework: ScaleChoice,
  frameworkPitches: ReturnType<typeof getCollection>,
) => {
  if (covers([chord], framework)) return framework;

  if (
    chord.harmonicScope === "borrowed" ||
    chord.harmonicScope === "modal-interchange"
  ) {
    const parallel = {
      ...framework,
      scale: framework.scale === "major" ? "minor" : "major",
    } as const;
    if (covers([chord], parallel)) return parallel;
  }

  const candidates = getLocalCandidates(chord, nextChord)
    .map((scale) => ({ root: chord.root.name, scale }))
    .filter((choice) => covers([chord], choice));

  // Prefer the dominant sound suggested by its destination or alteration.
  if (isDominant(chord)) return candidates[0];

  return candidates
    .map((choice) => ({
      choice,
      shared: [...getCollection(choice)].filter((pitch) =>
        frameworkPitches.has(pitch),
      ).length,
    }))
    .sort((first, second) => second.shared - first.shared)[0]?.choice;
};

export const recommendImprovisationScales = (
  progression: ResolvedProgression,
  steps: readonly ResolvedProgressionStep[] = progression.steps,
) => {
  const framework: ScaleChoice = {
    root: progression.tonic,
    scale: progression.template.tonalFramework,
  };
  const chords = steps.map(({ chord }) => chord);
  const isBlues =
    framework.scale === "blues" || framework.scale === "major-blues";
  const primaryBlues =
    isBlues &&
    chords.every(
      ({ source, formula }) =>
        source.root.alteration === 0 &&
        [1, 4, 5].includes(source.root.degree) &&
        !source.appliedTo &&
        formula.behavior.alterations.length === 0 &&
        (formula.id === "power5" ||
          formula.id === "major" ||
          formula.id === "minor" ||
          formula.id === "minor7" ||
          formula.supportsAppliedDominant),
    );

  // Blues scales are offered as phrasing choices even when they happen
  // to include all the chord tones in a particular blues.
  const coveringScale = [
    ...(isBlues ? [] : [framework.scale]),
    ...(relatedCollections[framework.scale] ?? []),
  ]
    .map((scale) => ({ ...framework, scale }))
    .find((choice) => covers(chords, choice));

  const frameworkPitches = getCollection(framework);
  const pentatonicName = frameworkPitches.has(
    getPitchClassAtOffset(getPitchClass(framework.root), 3),
  )
    ? "minor-pentatonic"
    : "major-pentatonic";
  const pentatonic: ScaleChoice = { ...framework, scale: pentatonicName };
  const coveringPitches = coveringScale && getCollection(coveringScale);
  const practicalScale =
    coveringPitches &&
    coveringScale?.scale !== pentatonic.scale &&
    [...getCollection(pentatonic)].every((pitch) => coveringPitches.has(pitch))
      ? pentatonic
      : undefined;

  const groups: ChordGuide[] = [];
  let previous: ChordGuide | undefined;
  for (const [index, step] of steps.entries()) {
    // If an alternate key-wide scale fits, point out where the original
    // framework still works. Straightforward diatonic changes need no guide.
    if (
      primaryBlues ||
      (coveringScale &&
        (coveringScale.scale === framework.scale ||
          isBlues ||
          !covers([step.chord], framework)))
    ) {
      previous = undefined;
      continue;
    }

    const nextStep =
      steps[index + 1] ??
      (progression.template.form === "loop" ? steps[0] : undefined);
    const scale = chooseLocalScale(
      step.chord,
      nextStep?.chord,
      framework,
      frameworkPitches,
    );
    if (
      previous &&
      previous.scale?.root === scale?.root &&
      previous.scale?.scale === scale?.scale
    ) {
      previous.steps.push(step);
    } else {
      previous = { steps: [step], scale };
      groups.push(previous);
    }
  }

  return {
    framework,
    coveringScale,
    practicalScale,
    bluesScale: primaryBlues ? framework : undefined,
    groups,
  };
};
