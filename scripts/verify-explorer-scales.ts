import assert from "node:assert/strict";
import { formatImprovisationScale } from "../src/features/improvisation/recommendScales";
import { explorerCollections } from "../src/features/progression-explorer/collections";
import {
  getExplorerImprovisationScales,
  summarizeExplorerScaleReferences,
} from "../src/features/progression-explorer/improvisationScales";
import {
  type ChordFormulaId,
  type DegreeAlteration,
  isScaleName,
  type ProgressionTemplate,
  type RelativeChordSpec,
  type ResolvedProgressionStep,
  resolveProgression,
} from "../src/features/progressions";
import { registeredTuningPresets } from "../src/features/tunings";
import { buildFretPositions } from "../src/helpers/fretboardHelpers";
import { tonicOptions } from "../src/helpers/musicTheory";
import type {
  PitchClass,
  ScaleDegree,
  TheoryScaleName,
  TonicName,
} from "../src/helpers/typesHelpers";

const chord = (
  degree: ScaleDegree,
  formulaId: ChordFormulaId,
  alteration: DegreeAlteration = 0,
  extras: Partial<RelativeChordSpec> = {},
): RelativeChordSpec => ({
  root: { degree, alteration },
  formulaId,
  ...extras,
});

const fixture = (
  tonic: TonicName,
  tonalFramework: TheoryScaleName,
  chords: readonly RelativeChordSpec[],
  reduce = false,
) => {
  const template: ProgressionTemplate = {
    category: "cadence",
    compatibleScales: [tonalFramework],
    explanation: "",
    form: "loop",
    harmonicDevices: [],
    id: "fixture",
    moodTags: [],
    reviewStatus: "reviewed",
    slug: "fixture",
    sourceReferenceIds: [],
    steps: chords.map((item, index) => ({
      id: `event-${index + 1}`,
      chord: item,
      durationBeats: 4,
    })),
    styleTags: [],
    title: "Fixture",
    tonalFramework,
  };
  return getExplorerImprovisationScales(
    resolveProgression(template, { currentKey: tonic, currentScale: "major" }),
    reduce,
  );
};

const local = (guidance: ReturnType<typeof fixture>) =>
  guidance.groups.map(({ scale, steps }) => [
    steps.map(({ id }) => id).join(","),
    scale && formatImprovisationScale(scale),
  ]);

const major = fixture("C", "major", [
  chord(1, "major"),
  chord(4, "major"),
  chord(5, "dominant7"),
  chord(1, "major"),
]);
assert.deepEqual(major.coveringScale, { root: "C", scale: "major" });
assert.deepEqual(major.practicalScale, {
  root: "C",
  scale: "major-pentatonic",
});
assert.deepEqual(local(major), []);

const naturalMinorChords = [
  chord(1, "minor"),
  chord(6, "major", -1),
  chord(3, "major", -1),
  chord(7, "major", -1),
];
const naturalMinor = fixture("A", "minor", naturalMinorChords);
assert.deepEqual(naturalMinor.coveringScale, { root: "A", scale: "minor" });
assert.deepEqual(naturalMinor.practicalScale, {
  root: "A",
  scale: "minor-pentatonic",
});
assert.deepEqual(local(naturalMinor), []);

const dominantMinorChords = [
  chord(1, "minor"),
  chord(6, "major", -1),
  chord(4, "minor"),
  chord(5, "dominant7"),
];
const minorResolution = fixture("A", "minor", dominantMinorChords);
assert.deepEqual(minorResolution.coveringScale, {
  root: "A",
  scale: "harmonic-minor",
});
assert.equal(minorResolution.practicalScale, undefined);
assert.deepEqual(local(minorResolution), [
  ["event-1,event-2,event-3", "A Natural Minor"],
]);
assert.equal(
  fixture("A", "harmonic-minor", dominantMinorChords).groups.length,
  0,
);

for (const [mode, chords] of [
  ["dorian", [chord(1, "minor"), chord(4, "major")]],
  ["phrygian", [chord(1, "minor"), chord(2, "major", -1)]],
  [
    "phrygian-dominant",
    [chord(1, "major"), chord(2, "major", -1), chord(7, "minor", -1)],
  ],
  ["mixolydian", [chord(1, "dominant7"), chord(7, "major", -1)]],
  ["lydian", [chord(1, "major7"), chord(2, "major")]],
  ["locrian", [chord(1, "half-diminished7"), chord(2, "major", -1)]],
  ["melodic-minor", [chord(1, "minor6"), chord(5, "dominant7")]],
] as const) {
  const guidance = fixture("E", mode, chords);
  assert.deepEqual(guidance.coveringScale, { root: "E", scale: mode }, mode);
  assert.deepEqual(local(guidance), [], mode);
}

const blues = fixture("A", "blues", [
  chord(1, "dominant7"),
  chord(4, "dominant7"),
  chord(5, "dominant7"),
]);
assert.equal(blues.coveringScale, undefined);
assert.deepEqual(blues.bluesScale, { root: "A", scale: "blues" });
assert.deepEqual(local(blues), []);

const appliedChords = [
  chord(1, "major"),
  chord(2, "dominant7", 0, { appliedTo: { degree: 5, alteration: 0 } }),
  chord(5, "dominant7"),
  chord(1, "major"),
];
assert.deepEqual(local(fixture("C", "major", appliedChords)), [
  ["event-1", "C Major"],
  ["event-2", "D Mixolydian"],
  ["event-3,event-4", "C Major"],
]);
assert.deepEqual(local(fixture("Db", "major", appliedChords))[1], [
  "event-2",
  "E♭ Mixolydian",
]);
assert.deepEqual(local(fixture("C#", "major", appliedChords))[1], [
  "event-2",
  "D♯ Mixolydian",
]);
const minorApplied = fixture("C", "major", [
  chord(1, "major"),
  chord(3, "dominant7", 0, {
    appliedTo: { degree: 6, alteration: 0, romanCase: "lower" },
  }),
  chord(6, "minor"),
  chord(5, "dominant7"),
]);
assert.deepEqual(local(minorApplied)[1], ["event-2", "E Phrygian Dominant"]);

const borrowedChords = [
  chord(1, "major"),
  chord(4, "minor", 0, { harmonicScope: "borrowed" }),
  chord(5, "dominant7"),
];
const borrowed = fixture("C", "major", borrowedChords);
assert.equal(borrowed.coveringScale, undefined);
assert.deepEqual(local(borrowed)[1], ["event-2", "C Natural Minor"]);
const mediant = fixture("C", "major", [chord(1, "major"), chord(3, "major")]);
assert.equal(mediant.coveringScale, undefined);
assert.deepEqual(local(mediant)[1], ["event-2", "E Mixolydian"]);

const extended = fixture("C", "major", [
  chord(1, "major9"),
  chord(2, "minor11"),
  chord(5, "dominant13"),
]);
assert.deepEqual(extended.coveringScale, { root: "C", scale: "major" });
const altered = fixture("C", "major", [
  chord(1, "major"),
  chord(5, "dominant7-flat9"),
  chord(5, "dominant7-sharp9"),
  chord(5, "dominant7-sharp11"),
]);
assert.equal(altered.coveringScale, undefined);
assert.deepEqual(local(altered), [
  ["event-1", "C Major"],
  ["event-2", "G Phrygian Dominant"],
  ["event-3,event-4", undefined],
]);

const slashChords = [
  chord(1, "major", 0, { bass: { degree: 3, alteration: 0 } }),
  chord(2, "dominant7", 0, { bass: { degree: 6, alteration: 0 } }),
  chord(5, "dominant7"),
];
const slash = fixture("C", "major", slashChords);
assert.equal(slash.groups[1].steps[0].chord.name, "D7/A");
assert.deepEqual(local(slash)[1], ["event-2", "D Mixolydian"]);
assert.deepEqual(fixture("C", "major", slashChords, true), slash);

const authoredPower = fixture("E", "dorian", [
  chord(1, "power5"),
  chord(4, "power5"),
]);
assert.ok(authoredPower.powerOnly);
assert.equal(authoredPower.reduced, false);
assert.deepEqual(authoredPower.coveringScale, { root: "E", scale: "dorian" });
const reduced = fixture("C", "major", borrowedChords, true);
assert.ok(reduced.reduced && reduced.powerOnly);
assert.deepEqual(reduced.coveringScale, { root: "C", scale: "major" });
assert.deepEqual(local(reduced), []);

// An independent pitch oracle checks spelling, transposition and coverage.
const intervals: Record<TheoryScaleName, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  "harmonic-minor": [0, 2, 3, 5, 7, 8, 11],
  "melodic-minor": [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  "phrygian-dominant": [0, 1, 4, 5, 7, 8, 10],
  "major-pentatonic": [0, 2, 4, 7, 9],
  "minor-pentatonic": [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
  "major-blues": [0, 2, 3, 4, 7, 9],
};
const pitch = (name: string) => {
  const natural = [9, 11, 0, 2, 4, 5, 7][name.charCodeAt(0) - 65];
  assert.match(name, /^[A-G](#{1,3}|b{1,3})?$/);
  return (
    (natural + (name[1] === "b" ? 1 - name.length : name.length - 1) + 12) % 12
  );
};
type Choice = NonNullable<ReturnType<typeof fixture>["coveringScale"]>;
const pitches = ({ root, scale }: Choice) =>
  intervals[scale].map((offset) => (pitch(root) + offset) % 12);

const tunings: readonly (readonly PitchClass[])[] = [
  ...registeredTuningPresets.map((preset) =>
    preset.midiPitchesHighToLow.map((note) => (note % 12) as PitchClass),
  ),
  [1, 1, 9, 2, 11, 10],
  [7, 2, 9, 0, 4, 3, 8],
  [9, 4, 11, 6, 1, 8, 3, 10],
];
let fretboardChecks = 0;
const verifyFretboard = (
  choice: Choice,
  tuning: readonly PitchClass[],
  fretCount: number,
) => {
  const rows = buildFretPositions(
    tuning,
    fretCount,
    choice.root,
    choice.scale,
    0,
  );
  assert.equal(rows.length, tuning.length);
  const collection = pitches(choice);
  for (const [string, row] of rows.entries()) {
    assert.equal(row.length, fretCount + 1);
    for (const [fret, position] of row.entries()) {
      const expectedPitch = (tuning[string] + fret) % 12;
      assert.equal(position.stringIndex, string);
      assert.equal(position.fret, fret);
      assert.equal(position.pitchClass, expectedPitch);
      assert.equal(
        position.scaleDegree === 1,
        expectedPitch === pitch(choice.root),
      );
      if (collection.includes(expectedPitch)) {
        assert.ok(position.noteName);
        assert.equal(pitch(position.noteName), expectedPitch);
        if (position.scaleDegree === 1)
          assert.equal(position.noteName, choice.root);
      } else {
        assert.equal(position.noteName, undefined);
        assert.equal(position.scaleDegree, undefined);
      }
    }
  }
  fretboardChecks += 1;
};

for (const { name: root } of tonicOptions) {
  for (const scale of Object.keys(intervals) as TheoryScaleName[]) {
    for (const tuning of tunings) {
      for (const fretCount of [12, 24])
        verifyFretboard({ root, scale }, tuning, fretCount);
    }
  }
}
assert.equal(
  buildFretPositions([4], 24, "C#", "major", 0)[0][1].noteName,
  "E#",
);
assert.equal(buildFretPositions([4], 24, "Db", "major", 0)[0][1].noteName, "F");
assert.equal(
  buildFretPositions([4], 12, "D", "mixolydian", 0)[0][10].noteName,
  "D",
);

const simplified = summarizeExplorerScaleReferences(naturalMinor);
assert.deepEqual(
  simplified.boards.map(({ scopes }) => scopes),
  [["entire-progression"], ["pentatonic"]],
);
const appliedReferences = summarizeExplorerScaleReferences(
  fixture("C", "major", appliedChords),
);
assert.deepEqual(
  appliedReferences.boards.map(({ scale, chordGroups }) => [
    formatImprovisationScale(scale),
    chordGroups.map((steps) => steps.map(({ id }) => id)),
  ]),
  [
    ["C Major", [["event-1"], ["event-3", "event-4"]]],
    ["D Mixolydian", [["event-2"]]],
  ],
);
assert.deepEqual(
  summarizeExplorerScaleReferences(altered).chordToneGroups.map(({ steps }) =>
    steps.map(({ id }) => id),
  ),
  [["event-3", "event-4"]],
);
assert.deepEqual(
  summarizeExplorerScaleReferences(blues).boards.map(({ scopes }) => scopes),
  [["blues"]],
);
assert.deepEqual(
  summarizeExplorerScaleReferences(reduced).boards.map(({ scale }) =>
    formatImprovisationScale(scale),
  ),
  ["C Major", "C Major Pentatonic"],
);

const signature = (guidance: ReturnType<typeof fixture>, tonic: number) => {
  const choice = (item?: Choice) =>
    item && [item.scale, (pitch(item.root) - tonic + 12) % 12];
  return [
    choice(guidance.coveringScale),
    choice(guidance.practicalScale),
    choice(guidance.bluesScale),
    guidance.groups.map(({ steps, scale }) => [
      steps.map(({ id }) => id),
      choice(scale),
    ]),
    guidance.reduced,
    guidance.powerOnly,
  ];
};
const cases = explorerCollections.flatMap(({ entries }) =>
  entries
    .filter(({ primary }) => primary)
    .map(({ progression }) => progression),
);
assert.equal(new Set(cases.map(({ id }) => id)).size, 500);
assert.equal(cases.length, 500);
assert.equal(
  new Set(tonicOptions.map(({ pitchClass }) => pitchClass)).size,
  12,
);
let checked = 0;
let reductions = 0;
const librarySpellings = new Map<string, Choice>();
for (const template of cases) {
  let baseline: unknown;
  let reductionBaseline: unknown;
  for (const { name, pitchClass } of tonicOptions) {
    const progression = resolveProgression(template, {
      currentKey: name,
      currentScale: isScaleName(template.tonalFramework)
        ? template.tonalFramework
        : "major",
    });
    const { steps } = progression;
    for (const reduce of [false, true]) {
      const guidance = getExplorerImprovisationScales(progression, reduce);
      for (const { scale } of summarizeExplorerScaleReferences(guidance)
        .boards) {
        librarySpellings.set(`${scale.root}:${scale.scale}`, scale);
      }
      const context = `${template.id} in ${name}${reduce ? " (power reduction)" : ""}`;
      const result = signature(guidance, pitchClass);
      if (reduce) {
        reductionBaseline ??= result;
        assert.deepEqual(result, reductionBaseline, context);
      } else {
        baseline ??= result;
        assert.deepEqual(result, baseline, context);
      }
      const fifthOf = (step: ResolvedProgressionStep) =>
        (step.chord.root.pitchClass + 7) % 12;
      const canReduce = steps.every(
        (step) =>
          step.chord.pitchClasses.some((pc) => pc === fifthOf(step)) &&
          (!step.chord.bass ||
            [step.chord.root.pitchClass, fifthOf(step)].includes(
              step.chord.bass.pitchClass,
            )),
      );
      assert.equal(
        guidance.reduced,
        reduce &&
          canReduce &&
          steps.some(({ chord }) => chord.formula.id !== "power5"),
        context,
      );
      assert.equal(guidance.framework.root, name, context);
      assert.equal(guidance.framework.scale, template.tonalFramework, context);
      if (guidance.coveringScale) {
        const collection = pitches(guidance.coveringScale);
        assert.equal(guidance.coveringScale.root, name, context);
        for (const step of steps) {
          const expected = guidance.reduced
            ? [step.chord.root.pitchClass, fifthOf(step)]
            : step.chord.pitchClasses;
          assert.ok(
            expected.every((pc) => collection.includes(pc)),
            context,
          );
        }
        if (guidance.practicalScale) {
          const subset = pitches(guidance.practicalScale);
          assert.ok(
            subset.length < collection.length &&
              subset.every((pc) => collection.includes(pc)),
            context,
          );
        }
      } else {
        assert.ok(guidance.bluesScale || guidance.groups.length > 0, context);
      }
      let previous = -1;
      for (const group of guidance.groups) {
        for (const [index, step] of group.steps.entries()) {
          const originalIndex = steps.findIndex(({ id }) => id === step.id);
          assert.ok(originalIndex > previous, context);
          if (index) assert.equal(originalIndex, previous + 1, context);
          previous = originalIndex;
          const original = steps[originalIndex];
          assert.equal(step.durationBeats, original.durationBeats, context);
          assert.equal(step.chord.root.name, original.chord.root.name, context);
          assert.equal(
            step.chord.bass?.name,
            original.chord.bass?.name,
            context,
          );
          if (guidance.reduced)
            assert.equal(step.chord.formula.id, "power5", context);
          else assert.equal(step.chord, original.chord, context);
          if (group.scale) {
            assert.ok(
              [name, step.chord.root.name].includes(group.scale.root),
              context,
            );
            const collection = pitches(group.scale);
            assert.ok(
              step.chord.pitchClasses.every((pc) => collection.includes(pc)),
              context,
            );
          }
        }
      }
      checked += 1;
      if (guidance.reduced) reductions += 1;
    }
  }
}

for (const scale of librarySpellings.values()) {
  verifyFretboard(scale, tunings[0], 24);
}

console.log(
  `Explorer improvisation scales passed for ${cases.length} progressions, all 12 pitch classes and ${tonicOptions.length} tonic spellings (${checked} source/reduction checks, ${reductions} transformed cases), plus independent musical fixtures.`,
);
console.log(
  `Explorer fretboards passed ${fretboardChecks} position checks, including 14 scales, all nine presets, custom 6-/7-/8-string tunings and ${librarySpellings.size} distinct spelled scale recommendations from the library.`,
);
