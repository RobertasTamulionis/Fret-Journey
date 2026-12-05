import assert from "node:assert/strict";
import { explorerOriginals } from "../src/data/explorer";
import { explorerEditorialSource } from "../src/data/explorer/authoring";
import {
  explorerLegacyExclusions,
  legacyExplorerCollection,
} from "../src/data/explorer/reuse";
import { progressionCatalog } from "../src/data/progressionCatalog";
import {
  type ArrangementPolicyId,
  createArrangementEngine,
} from "../src/features/progression-arrangements";
import { buildProgressionAudioPlan } from "../src/features/progression-audio";
import { explorerCollections } from "../src/features/progression-explorer/collections";
import {
  compareHarmonyToScale,
  deriveRomanNumeral,
  getHarmonicSequenceIdentity,
  getRhythmicSequenceIdentity,
  isScaleName,
  resolveProgression,
  validateProgressionCatalog,
} from "../src/features/progressions";
import { registeredTuningPresets } from "../src/features/tunings";
import {
  theoryScaleDefinitions,
  tonicOptions,
} from "../src/helpers/musicTheory";
import type { TheoryScaleName } from "../src/helpers/typesHelpers";
import { guitarFor } from "./arrangement-fixtures";

const originals = Object.values(explorerOriginals).flat();
const full = [...progressionCatalog, ...originals];
assert.deepEqual(validateProgressionCatalog(full, 0, "explorer").issues, []);
const legacyValidation = validateProgressionCatalog(progressionCatalog);
assert.equal(legacyValidation.count, 225);
assert.equal(legacyValidation.distinctHarmonicSequenceCount, 223);
assert.equal(legacyValidation.distinctRhythmicSequenceCount, 225);
assert.ok(legacyValidation.valid);
assert.ok(
  validateProgressionCatalog(full).issues.some(
    ({ code }) => code === "unsupported-voicing-formula",
  ),
);
const originalsById = new Set(originals.map(({ id }) => id));
const legacyIds = new Set(progressionCatalog.map(({ id }) => id));
const primary = explorerCollections.flatMap(({ entries }) =>
  entries
    .filter(({ primary }) => primary)
    .map(({ progression }) => progression),
);
assert.deepEqual(
  explorerCollections.map(
    ({ entries }) => entries.filter(({ primary }) => primary).length,
  ),
  [125, 125, 150, 100],
);
assert.deepEqual(
  explorerCollections.map(({ entries }) => entries.length),
  [125, 125, 151, 100],
);
assert.equal(new Set(primary.map(({ id }) => id)).size, 500);
assert.equal(new Set(primary.map(getHarmonicSequenceIdentity)).size, 500);
assert.equal(new Set(primary.map(getRhythmicSequenceIdentity)).size, 500);
assert.equal(
  new Set(primary.map(({ title }) => title.toLowerCase())).size,
  500,
);
assert.equal(primary.filter(({ id }) => legacyIds.has(id)).length, 210);
assert.equal(originals.length, 290);
assert.equal(Object.keys(explorerLegacyExclusions).length, 15);
for (const { id, entries } of explorerCollections) {
  assert.equal(
    new Set(entries.map(({ progressionId }) => progressionId)).size,
    entries.length,
  );
  for (const entry of entries) {
    const { progression } = entry;
    assert.equal(entry.progressionId, progression.id);
    assert.ok(
      originalsById.has(progression.id) || legacyIds.has(progression.id),
    );
    if (entry.primary && legacyIds.has(progression.id))
      assert.equal(legacyExplorerCollection(progression), id);
  }
}
const seen = new Set(progressionCatalog.map(getHarmonicSequenceIdentity));
const ordered = new Set(
  progressionCatalog.map((p) =>
    getHarmonicSequenceIdentity({ ...p, form: "sequence" }),
  ),
);
const frameworkNames = Object.keys(theoryScaleDefinitions) as TheoryScaleName[];
for (const item of originals) {
  const identity = getHarmonicSequenceIdentity(item);
  const unclosed = getHarmonicSequenceIdentity({ ...item, form: "sequence" });
  assert.ok(!seen.has(identity), item.id);
  assert.ok(!ordered.has(unclosed), item.id);
  seen.add(identity);
  ordered.add(unclosed);
  assert.deepEqual(item.sourceReferenceIds, [explorerEditorialSource]);
  assert.equal(item.reviewStatus, "reviewed");
  assert.equal(item.form === "loop" || item.form === "sequence", true);
  for (const tags of [item.styleTags, item.moodTags]) {
    assert.ok(
      tags.length > 0 && tags.every((tag) => /^[a-z][a-z -]*$/.test(tag)),
      item.id,
    );
    assert.equal(new Set(tags).size, tags.length);
  }
  assert.ok(item.difficulty && item.explanation.length < 220, item.id);
  const verifiedTonics = new Set();
  for (const { name, pitchClass } of tonicOptions) {
    const resolved = resolveProgression(item, {
      currentKey: name,
      currentScale: isScaleName(item.tonalFramework)
        ? item.tonalFramework
        : "major",
    });
    assert.equal(
      resolved.formula,
      item.steps.map(({ chord }) => deriveRomanNumeral(chord)).join(" – "),
    );
    for (const { chord } of resolved.steps) {
      const scope = chord.harmonicScope;
      if (scope === "chromatic" || scope === "borrowed") {
        assert.equal(
          compareHarmonyToScale([chord], name, item.tonalFramework)
            .containsAllChordTones,
          false,
          item.id,
        );
      }
      if (scope === "borrowed") {
        assert.ok(
          frameworkNames.some(
            (scale) =>
              scale !== item.tonalFramework &&
              compareHarmonyToScale([chord], name, scale).containsAllChordTones,
          ),
          `${item.id}: ${chord.name}`,
        );
      }
      if (chord.bass)
        assert.ok(chord.pitchClasses.includes(chord.bass.pitchClass));
    }
    verifiedTonics.add(pitchClass);
  }
  assert.equal(verifiedTonics.size, 12);
}

console.log(
  "Explorer content passed: 500 harmonic and rhythmic identities, 501 memberships, 210 reused and 290 original records, 15 tonic spellings.",
);

if (process.argv.includes("--arrangements")) {
  const engine = createArrangementEngine();
  const verify = (
    p: (typeof primary)[number],
    guitar = guitarFor(),
    policyId: ArrangementPolicyId = "smooth-voice-leading",
  ) => {
    const progression = resolveProgression(p, {
      currentKey: "A",
      currentScale: isScaleName(p.tonalFramework) ? p.tonalFramework : "major",
    });
    const result = engine.generate({
      progression,
      guitar,
      policyId,
      maxArrangements: 1,
    });
    assert.equal(
      result.status,
      "available",
      `${p.id} / ${guitar.registeredTuning.status} / ${policyId}: ${result.status}`,
    );
    const arrangement = result.arrangements[0];
    assert.equal(arrangement.harmony, "preserved");
    assert.equal(arrangement.steps.length, p.steps.length);
    for (const [
      i,
      { chord, voicing, id, durationBeats },
    ] of arrangement.steps.entries()) {
      assert.equal(id, p.steps[i].id);
      assert.equal(durationBeats, p.steps[i].durationBeats);
      assert.deepEqual(chord, progression.steps[i].chord);
      const sounding = voicing.strings.filter(
        (string) => string.kind !== "muted",
      );
      for (const tone of chord.tones.filter(({ required }) => required)) {
        assert.ok(
          sounding.some(({ pitchClass }) => pitchClass === tone.pitchClass),
        );
      }
      assert.ok(sounding.every(({ fret }) => fret <= guitar.fretCount));
      if (chord.bass && guitar.registeredTuning.status === "verified")
        assert.equal(voicing.bass?.pitchClass, chord.bass.pitchClass);
    }
    assert.equal(
      buildProgressionAudioPlan(arrangement.steps).available,
      guitar.registeredTuning.status === "verified",
    );
    return result.search.truncated;
  };
  let truncated = 0;
  let power = 0;
  for (const item of primary) {
    const isPower = item.steps.every(
      ({ chord }) => chord.formulaId === "power5",
    );
    if (isPower) power++;
    if (verify(item, guitarFor(), isPower ? "power" : "smooth-voice-leading"))
      truncated++;
  }

  const pick = (slug: string) => {
    const found = primary.find((p) => p.slug === slug);
    assert.ok(found, slug);
    return found;
  };
  const representative = [
    ["axis-four", "smooth-voice-leading"],
    ["explorer-dorian-natural-six-return", "compact-triad"],
    ["explorer-phrygian-power-thrash", "power"],
    ["explorer-jazz-sharp-eleven-authentic", "smooth-voice-leading"],
    ["explorer-melodic-minor-half-open", "smooth-voice-leading"],
    ["explorer-minor-four-on-the-tonic", "smooth-voice-leading"],
  ] as const;
  for (const preset of registeredTuningPresets) {
    for (const [slug, policy] of representative)
      verify(pick(slug), guitarFor(preset.id), policy);
  }
  for (const id of [
    "6-standard-e",
    "7-standard-b",
    "8-standard-f-sharp",
  ] as const) {
    const standard = guitarFor(id, 12);
    const custom = {
      ...standard,
      tuning: [5, ...standard.tuning.slice(1)] as const,
      registeredTuning: {
        status: "unregistered",
        midiPitches: null,
        reason: "pitch-class-only-custom",
        version: 1,
      },
    } as const;
    verify(pick("axis-four"), custom, "compact-triad");
    verify(pick("explorer-phrygian-power-thrash"), custom, "power");
  }
  console.log(
    `Arrangements: 500 complete in A / six-string Standard E / 24 frets (${power} Power, ${500 - power} Smooth); ${truncated} successful searches hit the candidate budget. Passed 54 registered preset cases and 6 custom cases.`,
  );
}
