import { isModalFramework } from "@/features/progressions/harmony";
import { deriveAppliedDominantRoot } from "@/features/progressions/resolver";
import type {
  ChordFormulaId,
  HarmonicScope,
  ProgressionTemplate,
  RelativeChordSpec,
  RelativeDegree,
} from "@/features/progressions/types";

export const explorerEditorialSource =
  "fret-journey-explorer-editorial-2026-11";

const degrees = ["I", "II", "III", "IV", "V", "VI", "VII"];
const suffixes = {
  "": "major",
  m: "minor",
  "5": "power5",
  dim: "diminished",
  aug: "augmented",
  "7": "dominant7",
  M7: "major7",
  m7: "minor7",
  m7b5: "half-diminished7",
  dim7: "diminished7",
  s2: "sus2",
  s4: "sus4",
  a9: "add9",
  ma9: "minor-add9",
  "6": "major6",
  m6: "minor6",
  "7s": "dominant7sus4",
  "9": "dominant9",
  M9: "major9",
  m9: "minor9",
  "11": "dominant11",
  m11: "minor11",
  "13": "dominant13",
  M13: "major13",
  m13: "minor13",
  "7b9": "dominant7-flat9",
  "7#9": "dominant7-sharp9",
  "7#11": "dominant7-sharp11",
  "7b13": "dominant7-flat13",
} as const satisfies Record<string, ChordFormulaId>;

const degree = (roman: string): RelativeDegree => {
  const [, accidental, name] = /^([b#]?)([IViv]+)$/.exec(roman) ?? [];
  const index = degrees.indexOf(name?.toUpperCase());
  if (index < 0) throw new Error(`Unknown Explorer scale degree: ${roman}`);
  return {
    degree: (index + 1) as RelativeDegree["degree"],
    alteration: accidental === "b" ? -1 : accidental === "#" ? 1 : 0,
  };
};

// Source notation: bVI, iv, V7b9, I/bVII (explicit chord-tone bass), V7>ii
// (applied dominant), ~ (parallel borrowing), ! (other chromatic harmony).
export const readExplorerChord = (
  token: string,
  defaultScope: HarmonicScope,
): RelativeChordSpec => {
  const [, marker, accidental, roman, suffix, separator, target] =
    /^([~!]?)([b#]?)([IV]+|[iv]+)([^/>]*)(?:([/>])([b#]?[IViv]+))?$/.exec(
      token,
    ) ?? [];
  if (!roman || !Object.hasOwn(suffixes, suffix))
    throw new Error(`Unknown Explorer chord: ${token}`);
  const minor = roman === roman.toLowerCase();
  const formulaId =
    minor && suffix === ""
      ? "minor"
      : minor && suffix === "7"
        ? "minor7"
        : suffixes[suffix as keyof typeof suffixes];
  if (separator === ">") {
    if (marker || accidental || roman !== "V")
      throw new Error(`Invalid applied dominant shorthand: ${token}`);
    const appliedTo = {
      ...degree(target),
      romanCase: target === target.toLowerCase() ? "lower" : "upper",
    } as const;
    return {
      formulaId,
      appliedTo,
      root: deriveAppliedDominantRoot(appliedTo),
      harmonicScope: "secondary-dominant",
    };
  }
  return {
    formulaId,
    root: degree(accidental + roman),
    ...(separator === "/" ? { bass: degree(target) } : {}),
    harmonicScope:
      marker === "~" ? "borrowed" : marker === "!" ? "chromatic" : defaultScope,
  };
};

type Profile = Pick<
  ProgressionTemplate,
  "tonalFramework" | "category" | "difficulty"
> & {
  genre: string;
  mood: string;
};

// Each line authors one ordered progression and its own short description.
// A trailing * on the title denotes a loop. Optional :beats overrides 4.
// An optional last column refines the batch's genre for a specific entry.
export const authorProgressions = (
  { tonalFramework, category, difficulty, genre, mood }: Profile,
  lines: string,
): ProgressionTemplate[] => {
  const scope =
    category === "blues"
      ? "blues"
      : isModalFramework(tonalFramework)
        ? "modal"
        : "diatonic";
  return lines
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [id, titleWithForm, pattern, explanation, genreOverride, other] =
        line.split("|").map((part) => part.trim());
      if (
        !id ||
        !titleWithForm ||
        !pattern ||
        !explanation ||
        other !== undefined
      )
        throw new Error(`Invalid Explorer editorial line: ${line}`);
      const form = titleWithForm.endsWith("*") ? "loop" : "sequence";
      const title =
        form === "loop" ? titleWithForm.slice(0, -1).trimEnd() : titleWithForm;
      const slug = `explorer-${id}`;
      const steps = pattern.split(/\s+/).map((written, index) => {
        const [chord, beats] = written.split(":");
        return {
          id: `${slug}-step-${index + 1}`,
          durationBeats: beats === undefined ? 4 : Number(beats),
          chord: readExplorerChord(chord, scope),
        };
      });
      return {
        id: `progression-${slug}`,
        slug,
        title,
        category,
        difficulty,
        form,
        tonalFramework,
        steps,
        explanation,
        reviewStatus: "reviewed",
        harmonicDevices: [
          ...new Set(
            steps.map(({ chord }) => chord.harmonicScope ?? "diatonic"),
          ),
        ],
        compatibleScales: [tonalFramework],
        meter: { beatsPerBar: 4, beatUnit: 4 },
        styleTags: [genreOverride || genre],
        moodTags: [mood],
        sourceReferenceIds: [explorerEditorialSource],
      };
    });
};
