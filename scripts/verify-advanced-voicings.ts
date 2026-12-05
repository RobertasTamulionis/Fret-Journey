import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { buildProgressionAudioPlan } from "../src/features/progression-audio";
import {
  type ChordFormulaId,
  chordFormulaIds,
  resolveRelativeChord,
} from "../src/features/progressions";
import {
  buildRegisteredTuningState,
  getRegisteredTuningPreset,
  getTuningPitchClasses,
  type RegisteredTuningPreset,
  registeredTuningPresets,
} from "../src/features/tunings";
import {
  buildResolvedChordVoicingRequest,
  compactVoicingPolicy,
  type ExpandedVoicing,
  type ExpandedVoicingPolicy,
  expandedVoicingLimits,
  expandedVoicingPolicy,
  findVoicingFingering,
  generateChordVoicings,
  getVoicingLocation,
  groupVoicingsByNeckRegion,
  isCompatibleBarre,
  isDrop2PitchStructure,
  searchExpandedChordVoicings,
  type VoicingGuitarContext,
} from "../src/features/voicings";
import { tonicOptions } from "../src/helpers/musicTheory";
import type {
  RegisteredTuningId,
  TonicName,
} from "../src/helpers/typesHelpers";

const root = { degree: 1, alteration: 0 } as const;
const contextFor = (
  preset: RegisteredTuningPreset,
  fretCount = 24,
): VoicingGuitarContext => ({
  fretCount,
  registeredTuning: buildRegisteredTuningState(preset),
  stringCount: preset.stringCount,
  tuning: getTuningPitchClasses(preset),
});
const requestFor = (
  tonic: TonicName,
  formulaId: ChordFormulaId,
  guitar = contextFor(getRegisteredTuningPreset("6-standard-e")),
) =>
  buildResolvedChordVoicingRequest(
    resolveRelativeChord({ root, formulaId }, tonic),
    guitar,
  );

const lowToHigh = (voicing: ExpandedVoicing): string =>
  [...voicing.strings]
    .reverse()
    .map((state) => (state.kind === "muted" ? "x" : state.fret))
    .join(" ");

const grip = (
  tonic: TonicName,
  formula: ChordFormulaId,
  expected: string,
  overrides: Partial<ExpandedVoicingPolicy>,
  presetId: RegisteredTuningId = "6-standard-e",
) => {
  const request = requestFor(
    tonic,
    formula,
    contextFor(getRegisteredTuningPreset(presetId)),
  );
  const count = expected.split(" ").filter((fret) => fret !== "x").length;
  const result = searchExpandedChordVoicings(request, {
    ...expandedVoicingPolicy,
    resultLimit: 32,
    minSoundingStrings: count,
    maxSoundingStrings: count,
    ...overrides,
  });
  const voicing = result.voicings.find(
    (candidate) => lowToHigh(candidate) === expected,
  );
  assert.ok(
    voicing,
    `${presetId} ${tonic} ${formula}: expected ${expected}, got ${result.voicings.map(lowToHigh).join(" / ")}`,
  );
  return voicing;
};

for (const [tonic, formula, expected, doublings] of [
  ["C", "major", "x 3 2 0 1 0", ["root", "third"]],
  ["G", "major", "3 2 0 0 0 3", ["root", "third"]],
  ["E", "minor", "0 2 2 0 0 0", ["root", "fifth"]],
  ["D", "major", "x x 0 2 3 2", ["root"]],
  ["A", "major", "x 0 2 2 2 0", ["root", "fifth"]],
] as const) {
  const voicing = grip(tonic, formula, expected, {
    requireFamily: "traditional-open",
  });
  assert.deepEqual(voicing.doublings, doublings);
}
const power = grip("E", "power5", "0 2 2 x x x", { requireFamily: "power" });
assert.deepEqual(power.registeredPitches, [40, 47, 52]);
assert.deepEqual(power.doublings, ["root"]);
const dyad = grip("E", "power5", "0 2 x x x x", {
  requireFamily: "power",
  fretRange: { min: 0, max: 3 },
  bass: "root",
});
assert.deepEqual(dyad.registeredPitches, [40, 47]);

const fMajor = grip("F", "major", "1 3 3 2 1 1", { requireFamily: "barre" });
assert.deepEqual(fMajor.barre, [
  { finger: 1, fret: 1, fromStringIndex: 0, toStringIndex: 5 },
]);
assert.equal(new Set(fMajor.fingers?.map(({ finger }) => finger)).size, 4);
assert.ok(fMajor.families.includes("movable-full"));
assert.ok(findVoicingFingering([1, 1, 2, 3, 3, 1], 4));
assert.equal(
  findVoicingFingering([2, 3, 2, 3, 2, 3, 2, 3], 4)?.barre.length,
  undefined,
); // five independent presses after a full barre
assert.equal(findVoicingFingering([null, 2, 3, 4, 5, 1], 4), undefined); // excessive low-position stretch
assert.equal(findVoicingFingering([2, 0, 2, null, 2, 3, 4, 5], 4), undefined);
assert.equal(
  isCompatibleBarre([2, 3, 2], {
    fret: 2,
    fromStringIndex: 0,
    toStringIndex: 2,
  }),
  true,
);
for (const conflictingFret of [0, 1, null]) {
  assert.equal(
    isCompatibleBarre([2, conflictingFret, 2], {
      fret: 2,
      fromStringIndex: 0,
      toStringIndex: 2,
    }),
    false,
  );
}
assert.ok(
  findVoicingFingering([0, 17, 17, 17, null, null], 3),
  "open strings cost no fret span",
);

const inversion = grip("C", "major", "x x 2 0 1 x", {
  requireFamily: "triad-inversion",
  bass: { pitchClass: 4 },
  fretRange: { min: 0, max: 5 },
});
assert.equal(inversion.bass?.midi, 52);
assert.equal(inversion.authoredBassPitchClass, undefined);
assert.ok(inversion.families.includes("compact-triad"));
const spread = grip("C", "major", "x 3 x 0 x 0", {
  requireFamily: "spread-triad",
  fretRange: { min: 0, max: 5 },
});
assert.deepEqual(spread.registeredPitches, [48, 55, 64]);
const drop2 = grip("C", "major7", "x 3 5 4 5 x", {
  requireFamily: "drop-2",
  bass: "root",
  fretRange: { min: 3, max: 5 },
});
// G3 B3 C4 E4 in close position. Lower C4 to C3.
assert.deepEqual(drop2.registeredPitches, [48, 55, 59, 64]);
assert.equal(isDrop2PitchStructure([55, 59, 60, 64]), false);
assert.equal(isDrop2PitchStructure([48, 55, 59, 64]), true);
assert.equal(isDrop2PitchStructure([48, 55, 60, 64]), false);

const thirteenth = grip("C", "dominant13", "x 3 2 3 x 5", {
  requireFamily: "extended",
  bass: "root",
  fretRange: { min: 2, max: 5 },
});
assert.deepEqual(thirteenth.registeredPitches, [48, 52, 58, 69]);
assert.deepEqual(thirteenth.omissions, ["fifth", "ninth", "eleventh"]);
assert.equal(thirteenth.registeredPitches?.includes(67), false);
const sharpNinth = grip("C", "dominant7-sharp9", "8 7 8 8 x x", {
  requireFamily: "extended",
  bass: "root",
  fretRange: { min: 3, max: 8 },
});
assert.deepEqual(sharpNinth.registeredPitches, [48, 52, 58, 63]);
assert.equal(
  sharpNinth.strings.find(
    (state) => state.kind !== "muted" && state.role === "ninth",
  )?.kind,
  "fretted",
);
assert.deepEqual(sharpNinth.omissions, ["fifth"]);
const plan = buildProgressionAudioPlan([
  { id: "c13", durationBeats: 4, voicing: thirteenth },
]);
assert.ok(plan.available);
assert.deepEqual(
  [...plan.events[0].midi].sort((a, b) => a - b),
  [48, 52, 58, 69],
);

for (const [preset, tonic, expected, midi] of [
  ["6-drop-d", "D", "0 0 0 x x x", [38, 45, 50]],
  ["7-drop-a", "A", "0 0 0 x x x x", [33, 40, 45]],
  ["8-drop-e", "E", "0 0 0 x x x x x", [28, 35, 40]],
] as const) {
  const voicing = grip(
    tonic,
    "power5",
    expected,
    {
      requireFamily: "power",
      bass: "root",
      fretRange: { min: 0, max: 4 },
    },
    preset,
  );
  assert.deepEqual(voicing.registeredPitches, midi);
}

const upper = grip("C", "major", "x x 17 17 17 x", {
  requireFamily: "compact-triad",
  fretRange: { min: 14, max: 19 },
  allowOpenStrings: false,
});
assert.equal(getVoicingLocation(upper).region.id, "frets-17-20");
assert.equal(
  groupVoicingsByNeckRegion([upper]).flatMap((group) => group.locations).length,
  1,
);

const c13Request = requestFor("C", "dominant13");
assert.deepEqual(generateChordVoicings(c13Request), []);
assert.equal(
  searchExpandedChordVoicings(c13Request, {
    ...expandedVoicingPolicy,
    omissions: [],
  }).unavailableReason,
  "no-matching-voicing",
);
assert.equal(
  searchExpandedChordVoicings(c13Request, {
    ...expandedVoicingPolicy,
    maxSoundingStrings: 3,
  }).unavailableReason,
  "no-matching-voicing",
);
assert.equal(
  searchExpandedChordVoicings(c13Request, {
    ...expandedVoicingPolicy,
    minSoundingStrings: 0,
  }).unavailableReason,
  "invalid-policy",
);

const custom = {
  ...requestFor("C", "major"),
  tuning: [4, 11, 7, 2, 9, 2] as const,
  registeredOpenMidi: null,
};
for (const requireFamily of [
  "drop-2",
  "spread-triad",
  "triad-inversion",
] as const) {
  assert.equal(
    searchExpandedChordVoicings(custom, {
      ...expandedVoicingPolicy,
      requireFamily,
    }).unavailableReason,
    "register-required",
  );
}
const customBass = searchExpandedChordVoicings(
  { ...custom, bassPitchClass: 4 },
  expandedVoicingPolicy,
);
assert.ok(customBass.voicings.length > 0);
for (const voicing of customBass.voicings) {
  assert.equal(voicing.bass, undefined);
  assert.equal(voicing.registeredPitches, undefined);
  assert.equal(voicing.registerStatus, "pitch-class-only");
  const lowestString = [...voicing.strings]
    .reverse()
    .find((state) => state.kind !== "muted");
  assert.equal(lowestString?.pitchClass, 4);
  assert.ok(
    !voicing.families.some((family) =>
      ["drop-2", "spread-triad", "triad-inversion"].includes(family),
    ),
  );
  assert.equal(
    buildProgressionAudioPlan([{ id: "custom", durationBeats: 4, voicing }])
      .available,
    false,
  );
}
const geometryOnly = searchExpandedChordVoicings(custom, {
  ...expandedVoicingPolicy,
  fingering: "geometry-only",
});
assert.ok(geometryOnly.voicings.length > 0);
assert.ok(
  geometryOnly.voicings.every(
    (voicing) =>
      voicing.feasibility === "geometry-only" && voicing.fingers === undefined,
  ),
);
const budgetStress = searchExpandedChordVoicings(
  {
    ...requestFor(
      "C",
      "dominant7-sharp9",
      contextFor(getRegisteredTuningPreset("8-drop-e")),
    ),
    registeredOpenMidi: null,
    tuning: [10, 10, 10, 10, 10, 10, 10, 10],
  },
  {
    ...expandedVoicingPolicy,
    requireFamily: "compact-triad",
    maxOccurrences: { root: 8, third: 8, fifth: 8, seventh: 8, ninth: 8 },
    maxInternalMutes: 7,
  },
);
assert.equal(budgetStress.truncated, true);
assert.equal(budgetStress.unavailableReason, "search-budget-exhausted");
const conflicting = searchExpandedChordVoicings(
  { ...requestFor("C", "major"), bassPitchClass: 4 },
  { ...expandedVoicingPolicy, bass: "root" },
);
assert.equal(conflicting.unavailableReason, "no-matching-voicing");
const upperPolicy = {
  ...expandedVoicingPolicy,
  fretRange: { min: 13, max: 24 },
};
assert.equal(
  searchExpandedChordVoicings(
    { ...requestFor("C", "major"), fretCount: 12 },
    upperPolicy,
  ).unavailableReason,
  "no-matching-voicing",
);

// Independent complete enumeration for C/E in a deliberately small window.
const small = requestFor("C", "major");
const expectedSmall: string[] = [];
const enumerateSmall = (frets: (number | null)[], pitches: number[]) => {
  if (frets.length === 6) {
    if (
      pitches.length === 3 &&
      Math.min(...pitches) % 12 === 4 &&
      [0, 4, 7].every((pc) => pitches.some((midi) => midi % 12 === pc))
    ) {
      expectedSmall.push(
        [...frets]
          .reverse()
          .map((fret) => fret ?? "x")
          .join(" "),
      );
    }
    return;
  }
  const open = [64, 59, 55, 50, 45, 40][frets.length];
  enumerateSmall([...frets, null], pitches);
  for (let fret = 0; fret <= 2; fret++) {
    if ([0, 4, 7].includes((open + fret) % 12))
      enumerateSmall([...frets, fret], [...pitches, open + fret]);
  }
};
enumerateSmall([], []);
const exactSmall = searchExpandedChordVoicings(
  { ...small, fretCount: 2, bassPitchClass: 4 },
  {
    ...expandedVoicingPolicy,
    maxInternalMutes: 7,
    maxSoundingStrings: 3,
    minSoundingStrings: 3,
    maxOccurrences: {},
    omissions: [],
    resultLimit: 32,
  },
);
assert.ok(expectedSmall.length > 0);
assert.deepEqual(
  exactSmall.voicings.map(lowToHigh).sort(),
  expectedSmall.sort(),
);
assert.equal(exactSmall.truncated, false);

for (const [tonic, formula, preset, expected] of [
  [
    "C",
    "major",
    "6-standard-e",
    "b97feae363a1cef150883d9ca7c7af84372b79fff44eb2c8bac4f2a9ed4e0959",
  ],
  [
    "F#",
    "minor-add9",
    "7-standard-b",
    "8020828060285840f719f1a90ad0a5af4481350951719fd7fcf3df595d1bdde6",
  ],
  [
    "D",
    "dominant7",
    "8-standard-f-sharp",
    "4fc6f6c1c33988f050544d318c87ab787c8b5ec2f0a3ab2124cabb57265dc3f2",
  ],
] as const) {
  const request = requestFor(
    tonic,
    formula,
    contextFor(getRegisteredTuningPreset(preset)),
  );
  const legacy = generateChordVoicings(request);
  assert.deepEqual(
    legacy,
    generateChordVoicings(request, compactVoicingPolicy),
  );
  assert.equal(
    createHash("sha256")
      .update(
        JSON.stringify(
          legacy.map(({ signature, rank, fretSpan }) => [
            signature,
            rank,
            fretSpan,
          ]),
        ),
      )
      .digest("hex"),
    expected,
  );
}

const diversityRequest = requestFor("C", "major");
const diverse = searchExpandedChordVoicings(
  diversityRequest,
  expandedVoicingPolicy,
);
assert.deepEqual(
  diverse,
  searchExpandedChordVoicings(diversityRequest, expandedVoicingPolicy),
);
assert.deepEqual(
  diverse.voicings,
  generateChordVoicings(diversityRequest, expandedVoicingPolicy),
);
assert.ok(diverse.voicings.some((v) => v.baseFret > 12));
assert.ok(diverse.voicings.some((v) => v.baseFret < 5));
assert.ok(new Set(diverse.voicings.map((v) => v.bass?.role)).size >= 2);
assert.ok(
  new Set(
    diverse.voicings.map(
      (v) => v.strings.filter((s) => s.kind !== "muted").length,
    ),
  ).size >= 2,
);

let total = 0;
let unavailable = 0;
let checked = 0;
const generatedFormulas = new Set<ChordFormulaId>();
const coveragePolicy = { ...expandedVoicingPolicy, resultLimit: 4 };
for (const preset of registeredTuningPresets) {
  for (const { name } of tonicOptions) {
    for (const formulaId of chordFormulaIds) {
      const context = contextFor(preset, 12);
      const request = requestFor(name, formulaId, context);
      const search = searchExpandedChordVoicings(request, coveragePolicy);
      total++;
      if (search.voicings.length > 0) generatedFormulas.add(formulaId);
      if (search.voicings.length === 0) {
        unavailable++;
        assert.ok(search.unavailableReason);
      }
      assert.ok(
        search.visitedNodes <= 13 * expandedVoicingLimits.nodesPerWindow,
      );
      assert.ok(search.voicings.length <= coveragePolicy.resultLimit);
      assert.equal(
        new Set(search.voicings.map((voicing) => voicing.signature)).size,
        search.voicings.length,
      );
      for (const v of search.voicings) {
        const sounded = v.strings.filter((state) => state.kind !== "muted");
        assert.equal(v.strings.length, preset.stringCount);
        assert.ok(v.frettedSpan <= coveragePolicy.maxFrettedSpan);
        const actualMidi = sounded
          .map(({ fret, stringIndex, pitchClass, midi, role }) => {
            const expected = preset.midiPitchesHighToLow[stringIndex] + fret;
            assert.ok(fret <= 12);
            assert.equal(midi, expected);
            assert.equal(pitchClass, expected % 12);
            assert.equal(
              request.tones.find((tone) => tone.role === role)?.pitchClass,
              pitchClass,
            );
            return expected;
          })
          .sort((a, b) => a - b);
        assert.equal(v.bass?.midi, actualMidi[0]);
        assert.deepEqual(v.registeredPitches, actualMidi);
        assert.equal(v.feasibility, "fingering-validated");
        assert.equal(v.ergonomicStatus, "uncertain");
        const frets = v.strings.map((state) =>
          state.kind === "muted" ? null : state.fret,
        );
        const fretted = sounded.filter((state) => state.kind === "fretted");
        const fingers = v.fingers ?? [];
        assert.equal(fingers.length, fretted.length);
        assert.equal(
          new Set(fingers.map((finger) => finger.stringIndex)).size,
          fretted.length,
        );
        assert.ok(
          fingers.every(
            ({ finger, stringIndex }) =>
              finger >= 1 &&
              finger <= 4 &&
              v.strings[stringIndex].kind === "fretted",
          ),
        );
        assert.ok(v.barre?.every((barre) => isCompatibleBarre(frets, barre)));
        for (const tone of request.tones) {
          const count = sounded.filter(
            (state) => state.role === tone.role,
          ).length;
          assert.equal(v.omissions.includes(tone.role), count === 0);
          assert.equal(v.doublings.includes(tone.role), count > 1);
          if (tone.required) assert.ok(count > 0);
          assert.ok(count <= (coveragePolicy.maxOccurrences[tone.role] ?? 1));
        }
        checked++;
      }
    }
  }
}
assert.ok(checked > 0);
assert.equal(generatedFormulas.size, chordFormulaIds.length);
console.log(
  `Expanded voicings passed: ${total} formula/tonic/preset requests, ${checked} validated grips, ${unavailable} explicit unavailable results.`,
);
