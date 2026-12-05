import assert from "node:assert/strict";
import {
  getProgressionBySlug,
  progressionCatalog,
  progressionCatalogValidation,
} from "../src/data/progressionCatalog";
import { isAuthoredChordSpec } from "../src/features/progression-builder";
import {
  type ChordFormulaId,
  chordFormulaIds,
  compareHarmonyToScale,
  getHarmonicSequenceIdentity,
  getResolvedChordToneIntervalLabel,
  getRhythmicSequenceIdentity,
  playableChordFormulaIds,
  type RelativeChordSpec,
  resolveRelativeChord,
  validateProgressionCatalog,
} from "../src/features/progressions";
import {
  buildResolvedChordVoicingRequest,
  generateChordVoicings,
} from "../src/features/voicings";
import {
  getDefaultRegisteredTuning,
  getDefaultTuning,
} from "../src/helpers/fretboardHelpers";
import {
  getPitchClass,
  getScaleTones,
  tonicOptions,
} from "../src/helpers/musicTheory";
import type { TheoryScaleName } from "../src/helpers/typesHelpers";

const root = { degree: 1, alteration: 0 } as const;
// Semitones above C, exact letters, conventional symbol, optional tones.
const extensions = [
  ["dominant9", [0, 4, 7, 10, 14], "C E G Bb D", "9", ["fifth"]],
  ["major9", [0, 4, 7, 11, 14], "C E G B D", "maj9", ["fifth"]],
  ["minor9", [0, 3, 7, 10, 14], "C Eb G Bb D", "m9", ["fifth"]],
  [
    "dominant11",
    [0, 4, 7, 10, 14, 17],
    "C E G Bb D F",
    "11",
    ["third", "fifth", "ninth"],
  ],
  [
    "minor11",
    [0, 3, 7, 10, 14, 17],
    "C Eb G Bb D F",
    "m11",
    ["fifth", "ninth"],
  ],
  [
    "dominant13",
    [0, 4, 7, 10, 14, 17, 21],
    "C E G Bb D F A",
    "13",
    ["fifth", "ninth", "eleventh"],
  ],
  [
    "major13",
    [0, 4, 7, 11, 14, 17, 21],
    "C E G B D F A",
    "maj13",
    ["fifth", "ninth", "eleventh"],
  ],
  [
    "minor13",
    [0, 3, 7, 10, 14, 17, 21],
    "C Eb G Bb D F A",
    "m13",
    ["fifth", "ninth", "eleventh"],
  ],
  ["dominant7-flat9", [0, 4, 7, 10, 13], "C E G Bb Db", "7(♭9)", ["fifth"]],
  ["dominant7-sharp9", [0, 4, 7, 10, 15], "C E G Bb D#", "7(♯9)", ["fifth"]],
  ["dominant7-sharp11", [0, 4, 7, 10, 18], "C E G Bb F#", "7(♯11)", ["fifth"]],
  ["dominant7-flat13", [0, 4, 7, 10, 20], "C E G Bb Ab", "7(♭13)", ["fifth"]],
] as const satisfies readonly (readonly [
  ChordFormulaId,
  readonly number[],
  string,
  string,
  readonly string[],
])[];

const legacyIntervals = {
  power5: [0, 7],
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10],
  major7: [0, 4, 7, 11],
  minor7: [0, 3, 7, 10],
  "half-diminished7": [0, 3, 6, 10],
  diminished7: [0, 3, 6, 9],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  add9: [0, 4, 7, 14],
  "minor-add9": [0, 3, 7, 14],
  major6: [0, 4, 7, 9],
  minor6: [0, 3, 7, 9],
  dominant7sus4: [0, 5, 7, 10],
} as const;
const expectedIntervals = new Map<ChordFormulaId, readonly number[]>([
  ...(Object.entries(legacyIntervals) as [
    keyof typeof legacyIntervals,
    readonly number[],
  ][]),
  ...extensions.map(([id, semitones]) => [id, semitones] as const),
]);
assert.equal(expectedIntervals.size, chordFormulaIds.length);
assert.deepEqual(playableChordFormulaIds, Object.keys(legacyIntervals));

const expectedScales = {
  major: "C D E F G A B",
  minor: "C D Eb F G Ab Bb",
  dorian: "C D Eb F G A Bb",
  phrygian: "C Db Eb F G Ab Bb",
  lydian: "C D E F# G A B",
  mixolydian: "C D E F G A Bb",
  locrian: "C Db Eb F Gb Ab Bb",
  "harmonic-minor": "C D Eb F G Ab B",
  "melodic-minor": "C D Eb F G A B",
  "phrygian-dominant": "C Db E F G Ab Bb",
  "major-pentatonic": "C D E G A",
  "minor-pentatonic": "C Eb F G Bb",
  blues: "C Eb F Gb G Bb",
  "major-blues": "C D Eb E G A",
} satisfies Record<TheoryScaleName, string>;

assert.equal(
  new Set(tonicOptions.map(({ pitchClass }) => pitchClass)).size,
  12,
);
for (const { name: tonic, pitchClass } of tonicOptions) {
  for (const [formulaId, semitones] of expectedIntervals) {
    const chord = resolveRelativeChord({ root, formulaId }, tonic);
    assert.deepEqual(
      chord.tones.map((t) => t.semitones),
      semitones,
    );
    assert.deepEqual(
      chord.tones.map((t) => getPitchClass(t.name)),
      semitones.map((n) => (pitchClass + n) % 12),
    );
  }
  for (const [scale, notes] of Object.entries(expectedScales) as [
    TheoryScaleName,
    string,
  ][]) {
    const tones = getScaleTones(tonic, scale);
    const expected = notes.split(" ");
    assert.deepEqual(
      tones.map((t) => getPitchClass(t.name)),
      expected.map((n) => (getPitchClass(n) + pitchClass) % 12),
    );
    if (tonic === "C")
      assert.deepEqual(
        tones.map((t) => t.name),
        expected,
      );
  }
}

for (const [formulaId, , notes, suffix, optional] of extensions) {
  const chord = resolveRelativeChord({ root, formulaId }, "C");
  assert.equal(chord.name, `C${suffix}`);
  assert.equal(
    chord.romanNumeral,
    suffix.startsWith("m") && !suffix.startsWith("maj")
      ? `i${suffix.slice(1)}`
      : `I${suffix}`,
  );
  assert.deepEqual(
    chord.tones.map((t) => t.name),
    notes.split(" "),
  );
  assert.deepEqual(
    chord.tones.filter((t) => !t.required).map((t) => t.role),
    optional,
  );
  assert.deepEqual(chord.formula.behavior.omittable, optional);
  assert.ok(
    chord.tones.filter((t) => t.required).some((t) => t.role === "seventh"),
  );
  assert.equal(chord.tones.at(-1)?.required, true);
  assert.equal(isAuthoredChordSpec({ root: "C", formulaId }), false);
  assert.deepEqual(
    generateChordVoicings(
      buildResolvedChordVoicingRequest(chord, {
        fretCount: 24,
        registeredTuning: getDefaultRegisteredTuning(8),
        stringCount: 8,
        tuning: getDefaultTuning(8),
      }),
    ),
    [],
  );
}
assert.equal(
  resolveRelativeChord({ root, formulaId: "diminished7" }, "Cb").tones.at(-1)
    ?.name,
  "Bbbb",
);
const altered = resolveRelativeChord(
  { root, formulaId: "dominant7-sharp9" },
  "C#",
);
assert.equal(altered.tones.at(-1)?.name, "D##");
const flatThirteen = resolveRelativeChord(
  { root, formulaId: "dominant7-flat13" },
  "Cb",
);
assert.equal(flatThirteen.tones.at(-1)?.name, "Abb");
assert.deepEqual(
  [
    "dominant7-flat9",
    "dominant7-sharp9",
    "dominant7-sharp11",
    "dominant7-flat13",
    "dominant11",
    "major13",
  ].map((id) => {
    const chord = resolveRelativeChord(
      { root, formulaId: id as ChordFormulaId },
      "C",
    );
    const highest = chord.tones.at(-1);
    assert.ok(highest);
    return [highest.diatonicSteps, getResolvedChordToneIntervalLabel(highest)];
  }),
  [
    [8, "m9"],
    [8, "A9"],
    [10, "A11"],
    [12, "m13"],
    [10, "P11"],
    [12, "M13"],
  ],
);

const applied = resolveRelativeChord(
  {
    root: { degree: 2, alteration: 0 },
    appliedTo: { degree: 5, alteration: 0 },
    formulaId: "dominant7-flat9",
    bass: { degree: 4, alteration: 1 },
  },
  "C",
);
assert.equal(applied.name, "D7(♭9)/F♯");
assert.equal(applied.romanNumeral, "(V7(♭9)/V)/♯4");
assert.equal(applied.harmonicScope, "secondary-dominant");
assert.throws(
  () =>
    resolveRelativeChord(
      {
        root,
        formulaId: "dominant13",
        bass: { degree: 2, alteration: -1 },
      },
      "C",
    ),
  /Slash bass/,
);

const find = (slug: string) => {
  const template = getProgressionBySlug(slug);
  assert.ok(template, slug);
  return template;
};
const chords = (slug: string) =>
  find(slug).steps.map(({ chord }) => resolveRelativeChord(chord, "C"));
const vamp = chords("dorian-minor-seven-vamp");
assert.deepEqual(
  vamp.map((c) => c.name),
  ["Cm7", "F"],
);
assert.deepEqual(find("dorian-minor-seven-vamp").compatibleScales, ["dorian"]);
assert.equal(
  compareHarmonyToScale(vamp, "C", "dorian").containsAllChordTones,
  true,
);
assert.equal(
  compareHarmonyToScale(vamp, "C", "minor").containsAllChordTones,
  false,
);
assert.equal(
  compareHarmonyToScale([vamp[0]], "C", "minor-pentatonic")
    .containsAllChordTones,
  true,
);
const dominantThirteen = resolveRelativeChord(
  { root, formulaId: "dominant13" },
  "C",
);
assert.equal(
  compareHarmonyToScale([dominantThirteen], "C", "major-blues")
    .containsAllRequiredTones,
  false,
);
assert.equal(
  compareHarmonyToScale([dominantThirteen], "C", "minor").containsAllChordTones,
  false,
);
const c13 = resolveRelativeChord({ root, formulaId: "major13" }, "C");
const lydian = compareHarmonyToScale([c13], "C", "lydian");
assert.equal(lydian.containsAllRequiredTones, true);
assert.deepEqual(
  lydian.tonesOutsideScale.map((t) => t.name),
  ["F"],
);

assert.deepEqual(
  chords("relative-sixth-pop")
    .slice(0, 1)
    .map((c) => [c.name, c.harmonicScope]),
  [["Am6", "chromatic"]],
);
assert.deepEqual(
  chords("minor-sixth-lament")
    .slice(0, 1)
    .map((c) => [c.name, c.harmonicScope]),
  [["Cm6", "modal-interchange"]],
);
assert.ok(
  progressionCatalog
    .filter((p) => p.category === "blues")
    .every(
      (p) =>
        p.harmonicDevices.includes("blues") &&
        !p.harmonicDevices.includes("diatonic"),
    ),
);
assert.equal(
  chords("major-minor-plagal-shade").find((c) => c.name === "Fm")
    ?.harmonicScope,
  "borrowed",
);
assert.equal(
  chords("phrygian-four-chord-field").find((c) => c.name === "B♭")
    ?.harmonicScope,
  "modal-interchange",
);

const axis = find("axis-four");
const rotate = { ...axis, steps: [...axis.steps.slice(1), axis.steps[0]] };
assert.equal(
  getHarmonicSequenceIdentity(axis),
  getHarmonicSequenceIdentity(rotate),
);
assert.equal(
  getRhythmicSequenceIdentity(axis),
  getRhythmicSequenceIdentity(rotate),
);
assert.notEqual(
  getHarmonicSequenceIdentity({ ...axis, form: "sequence" }),
  getHarmonicSequenceIdentity({ ...rotate, form: "sequence" }),
);
const enharmonicRoot: RelativeChordSpec = {
  root: { degree: 2, alteration: -2 },
  formulaId: "major",
  harmonicScope: "chromatic",
};
const reanalyzed = {
  ...axis,
  steps: [{ ...axis.steps[0], chord: enharmonicRoot }, ...axis.steps.slice(1)],
};
assert.equal(
  getHarmonicSequenceIdentity(axis),
  getHarmonicSequenceIdentity(reanalyzed),
);
for (const [first, second] of [
  ["circle-six-two-five-one", "relative-minor-two-five"],
  ["two-five-of-two", "short-rhythm-turnaround"],
]) {
  assert.equal(
    getHarmonicSequenceIdentity(find(first)),
    getHarmonicSequenceIdentity(find(second)),
  );
  assert.notEqual(
    getRhythmicSequenceIdentity(find(first)),
    getRhythmicSequenceIdentity(find(second)),
  );
}
assert.equal(progressionCatalogValidation.distinctHarmonicSequenceCount, 223);
assert.equal(progressionCatalogValidation.distinctRhythmicSequenceCount, 225);

const bad = find("relative-sixth-pop");
const mislabeled = {
  ...bad,
  harmonicDevices: ["diatonic"] as const,
  steps: bad.steps.map((s) => ({
    ...s,
    chord: { ...s.chord, harmonicScope: "diatonic" as const },
  })),
};
assert.ok(
  validateProgressionCatalog([mislabeled], 0).issues.some(
    (i) => i.code === "out-of-framework-tone",
  ),
);
console.log(
  "Progression theory passed: 29 formulas, 14 scale collections, all 15 tonic spellings, and catalog classification/identity.",
);
