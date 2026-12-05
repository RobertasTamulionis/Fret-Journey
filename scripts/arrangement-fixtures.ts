import {
  type ChordFormulaId,
  type ProgressionForm,
  type ProgressionTemplate,
  type RelativeChordSpec,
  resolveProgression,
} from "../src/features/progressions";
import {
  buildRegisteredTuningState,
  getRegisteredTuningPreset,
  getTuningPitchClasses,
} from "../src/features/tunings";
import type { VoicingGuitarContext } from "../src/features/voicings";
import type {
  RegisteredTuningId,
  ScaleDegree,
  ScaleName,
  TheoryScaleName,
  TonicName,
} from "../src/helpers/typesHelpers";

export const guitarFor = (
  presetId: RegisteredTuningId = "6-standard-e",
  fretCount = 24,
): VoicingGuitarContext => {
  const preset = getRegisteredTuningPreset(presetId);
  return {
    fretCount,
    registeredTuning: buildRegisteredTuningState(preset),
    stringCount: preset.stringCount,
    tuning: getTuningPitchClasses(preset),
  };
};

const degree = (degree: ScaleDegree, alteration: 0 | -1 = 0) => ({
  degree,
  alteration,
});
const chord = (
  root: ScaleDegree,
  formulaId: ChordFormulaId = "major",
  alteration: 0 | -1 = 0,
): RelativeChordSpec => ({ root: degree(root, alteration), formulaId });

export const fixture = (
  id: string,
  tonic: TonicName,
  chords: readonly RelativeChordSpec[],
  {
    form = "loop",
    scale = "major",
    tonalFramework = scale,
  }: {
    form?: ProgressionForm;
    scale?: ScaleName;
    tonalFramework?: TheoryScaleName;
  } = {},
) => {
  const template: ProgressionTemplate = {
    id,
    slug: id,
    title: id,
    category: "cadence",
    form,
    tonalFramework,
    compatibleScales: [tonalFramework],
    harmonicDevices: [],
    moodTags: [],
    reviewStatus: "draft",
    sourceReferenceIds: [],
    styleTags: [],
    explanation: "",
    steps: chords.map((chord, i) => ({
      id: `event-${i + 1}`,
      chord,
      durationBeats: [4, 2, 2, 3][i % 4],
    })),
  };
  return resolveProgression(template, {
    currentKey: tonic,
    currentScale: scale,
  });
};

const minorLoop = [
  chord(1, "minor"),
  chord(6, "major", -1),
  chord(3, "major", -1),
  chord(7, "major", -1),
];
export const powerChords = [
  chord(1, "power5"),
  chord(4, "power5"),
  chord(5, "power5"),
];

export const arrangementFixtures = {
  am: fixture("am-f-c-g", "A", minorLoop, { scale: "minor" }),
  em: fixture("em-c-g-d", "E", minorLoop, { scale: "minor" }),
  cadence: fixture("i-iv-v", "C", [chord(1), chord(4), chord(5)], {
    form: "sequence",
  }),
  jazz: fixture("ii-v-i", "C", [
    chord(2, "minor7"),
    chord(5, "dominant7"),
    chord(1, "major7"),
  ]),
  modal: fixture(
    "d-dorian-vamp",
    "D",
    [chord(1, "minor"), { ...chord(4), harmonicScope: "modal" }],
    { scale: "minor", tonalFramework: "dorian" },
  ),
  applied: fixture("v-of-v", "C", [
    {
      ...chord(2, "dominant7"),
      appliedTo: degree(5),
      harmonicScope: "secondary-dominant",
    },
    chord(5),
    chord(1),
  ]),
  borrowed: fixture("major-minor-iv", "C", [
    chord(1),
    { ...chord(4, "minor"), harmonicScope: "borrowed" },
    chord(1),
  ]),
  slash: fixture("slash-basses", "C", [
    { ...chord(1), bass: degree(3) },
    { ...chord(5), bass: degree(2) },
    chord(1),
  ]),
  fifthBass: fixture("fifth-bass", "C", [
    { ...chord(1), bass: degree(5) },
    chord(4),
  ]),
  diminished: fixture("diminished", "C", [chord(1), chord(7, "diminished")]),
  extended: fixture("extensions", "C", [
    chord(1, "major13"),
    chord(4, "dominant9"),
    chord(5, "dominant7-flat9"),
  ]),
  repeated: fixture(
    "repeated-events",
    "E",
    [...minorLoop, minorLoop[0], minorLoop[1], minorLoop[0], minorLoop[3]],
    { scale: "minor" },
  ),
  eight: fixture(
    "eight-chord",
    "E",
    [
      ...minorLoop,
      chord(4, "minor"),
      chord(5),
      chord(2, "diminished"),
      chord(1, "minor"),
    ],
    { scale: "minor" },
  ),
};

export const lowToHighFrets = (voicing: {
  strings: readonly (
    | { kind: "muted" }
    | { kind: "open" | "fretted"; fret: number }
  )[];
}) =>
  [...voicing.strings]
    .reverse()
    .map((position) => (position.kind === "muted" ? "x" : position.fret))
    .join(" ");
