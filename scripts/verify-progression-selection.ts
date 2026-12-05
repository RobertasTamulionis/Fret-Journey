import assert from "node:assert/strict";
import { getProgressionBySlug } from "../src/data/progressionCatalog";
import { buildProgressionAudioPlan } from "../src/features/progression-audio";
import { resolveAuthoredProgression } from "../src/features/progression-builder";
import { resolveProgression } from "../src/features/progressions";
import {
  buildRegisteredTuningState,
  getTuningPitchClasses,
  registeredTuningPresets,
} from "../src/features/tunings/registeredTunings";
import {
  buildResolvedChordVoicingRequest,
  generateChordVoicings,
  getEffectiveVoicingMaximumFret,
  getSelectedProgressionVoicings,
  getVoicingFrettedPositions,
  getVoicingGuitarConfigurationKey,
  reconcileProgressionVoicingSignatures,
  type VoicingGuitarContext,
} from "../src/features/voicings";
import { getRegisteredTuningState } from "../src/helpers/fretboardHelpers";
import "./verify-progression-builder";
import "./verify-registered-tunings";
import "./verify-musical-context";
import "./verify-improvisation";
import "./verify-voice-leading";

const builder = resolveAuthoredProgression({
  version: 1,
  id: "selection-regression",
  name: "Selection regression",
  context: { tonic: "C", scale: "major" },
  createdAt: "2026-11-27T00:00:00.000Z",
  updatedAt: "2026-11-27T00:00:00.000Z",
  form: "loop",
  steps: [
    { id: "c-major", chord: { root: "C", formulaId: "major" } },
    { id: "g-over-b", chord: { root: "G", formulaId: "major", bass: "B" } },
  ],
});
const template = getProgressionBySlug("circle-six-two-five-one");
assert.ok(template);
const catalog = resolveProgression(template, {
  currentKey: "C",
  currentScale: "major",
});
const contexts: VoicingGuitarContext[] = registeredTuningPresets.map(
  (preset) => ({
    fretCount: 24,
    stringCount: preset.stringCount,
    tuning: getTuningPitchClasses(preset),
    registeredTuning: buildRegisteredTuningState(preset),
  }),
);
const candidates = (
  progression: typeof builder,
  context: VoicingGuitarContext,
) =>
  progression.steps.map(({ chord }) =>
    generateChordVoicings(buildResolvedChordVoicingRequest(chord, context)),
  );

// The audited failure: Builder retained index 3 while audio fell back by signature.
const standard = candidates(builder, contexts[0]);
const dropD = candidates(builder, contexts[3]);
const original = { "c-major": standard[0][3].signature };
const selectedDropD = getSelectedProgressionVoicings(builder, dropD, original);
assert.notEqual(dropD[0][3].signature, selectedDropD[0].voicing.signature);
assert.equal(selectedDropD[0].voicing, dropD[0][0]);
const reconciled = reconcileProgressionVoicingSignatures(
  selectedDropD,
  original,
);
assert.equal(reconciled["c-major"], dropD[0][0].signature);
assert.equal(
  reconcileProgressionVoicingSignatures(selectedDropD, reconciled),
  reconciled,
);
assert.equal(
  getSelectedProgressionVoicings(builder, standard, original)[0].voicing,
  standard[0][3],
);

let checked = 0;
for (const progression of [builder, catalog]) {
  let signatures: Record<string, string> = {
    removed: "stale",
    [progression.steps[0].id]: "invalid",
  };
  for (const context of contexts) {
    const choices = candidates(progression, context);
    const selected = getSelectedProgressionVoicings(
      progression,
      choices,
      signatures,
    );
    signatures = reconcileProgressionVoicingSignatures(selected, signatures);
    assert.deepEqual(
      Object.keys(signatures),
      progression.steps.map(({ id }) => id),
    );
    assert.deepEqual(
      selected,
      getSelectedProgressionVoicings(progression, choices, signatures),
    );
    const plan = buildProgressionAudioPlan(selected);
    assert.ok(plan.available);
    selected.forEach(({ id, voicing }, index) => {
      assert.ok(
        choices[index].includes(voicing),
        "selection must use a current candidate object",
      );
      assert.equal(id, progression.steps[index].id);
      assert.equal(voicing.strings.length, context.stringCount);
      const fretted = getVoicingFrettedPositions(voicing);
      const expectedMidi = voicing.strings.flatMap((state) => {
        if (state.kind === "muted") return [];
        assert.equal(
          fretted.has(`${state.stringIndex}-${state.fret}`),
          state.kind === "fretted",
        );
        assert.equal(state.openPitchClass, context.tuning[state.stringIndex]);
        assert.ok(context.registeredTuning.status === "verified");
        const midi =
          context.registeredTuning.midiPitches[state.stringIndex] + state.fret;
        assert.equal(state.midi, midi);
        return [midi];
      });
      assert.deepEqual(
        plan.events[index].midi,
        expectedMidi,
        "audio must use the displayed grip's exact frets and register",
      );
      if (progression.steps[index].chord.bass) {
        assert.equal(
          Math.min(...expectedMidi) % 12,
          progression.steps[index].chord.bass.pitchClass,
        );
      }
      checked++;
    });
  }
  const tuning = [...contexts[0].tuning];
  tuning[0] = 5;
  const custom: VoicingGuitarContext = {
    ...contexts[0],
    tuning,
    registeredTuning: getRegisteredTuningState(6, tuning),
  };
  const customSelected = getSelectedProgressionVoicings(
    progression,
    candidates(progression, custom),
    signatures,
  );
  assert.equal(buildProgressionAudioPlan(customSelected).available, false);
  assert.ok(
    customSelected.every(({ voicing }) =>
      voicing.strings.every(
        (state) => state.kind === "muted" || state.midi === undefined,
      ),
    ),
  );
  assert.notEqual(
    getVoicingGuitarConfigurationKey(custom),
    getVoicingGuitarConfigurationKey(contexts[0]),
  );
}

for (const fretCount of [0, 1, 3, 5, 12, 24]) {
  const request = buildResolvedChordVoicingRequest(builder.steps[0].chord, {
    ...contexts[0],
    fretCount,
  });
  assert.equal(request.fretCount, fretCount);
  const result = generateChordVoicings(request);
  if (fretCount >= 3) assert.ok(result.length > 0);
  assert.ok(
    result.every(({ strings }) =>
      strings.every(
        (state) =>
          state.kind === "muted" || state.fret <= Math.min(fretCount, 12),
      ),
    ),
  );
  assert.equal(
    getEffectiveVoicingMaximumFret(fretCount),
    Math.min(fretCount, 12),
  );
}
for (const fretCount of [-1, NaN, 1.5, Infinity]) {
  assert.deepEqual(
    generateChordVoicings(
      buildResolvedChordVoicingRequest(builder.steps[0].chord, {
        ...contexts[0],
        fretCount,
      }),
    ),
    [],
  );
}
assert.deepEqual(
  candidates(builder, { ...contexts[0], fretCount: 12 }),
  standard,
);
assert.notEqual(
  getVoicingGuitarConfigurationKey({ ...contexts[0], fretCount: 12 }),
  getVoicingGuitarConfigurationKey(contexts[0]),
);
assert.equal(
  getVoicingGuitarConfigurationKey({
    ...contexts[0],
    tuning: [...contexts[0].tuning],
  }),
  getVoicingGuitarConfigurationKey(contexts[0]),
);
assert.equal(
  new Set(contexts.map(getVoicingGuitarConfigurationKey)).size,
  contexts.length,
);
console.log(
  `Progression selection verification passed: ${checked} selected grips across catalog/Builder and all nine presets, custom tuning, fret bounds, and existing progression domain checks.`,
);
