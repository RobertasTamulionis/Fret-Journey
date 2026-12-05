import assert from "node:assert/strict";
import { getProgressionBySlug } from "../src/data/progressionCatalog";
import {
  type ArrangementPolicyId,
  type ArrangementRequest,
  arrangementPolicies,
  createArrangementEngine,
  generateProgressionArrangements,
  type ResolvedArrangement,
} from "../src/features/progression-arrangements";
import {
  type CandidateGraph,
  optimizeCandidateGraph,
} from "../src/features/progression-arrangements/optimize";
import { matchRegisteredVoices } from "../src/features/progression-arrangements/scoring";
import { buildProgressionAudioPlan } from "../src/features/progression-audio";
import {
  authoredProgressionSchemaVersion,
  resolveAuthoredProgression,
} from "../src/features/progression-builder";
import { resolveProgression } from "../src/features/progressions";
import { registeredTuningPresets } from "../src/features/tunings";
import {
  findVoicingFingering,
  getVoicingFrettedPositions,
  isDrop2PitchStructure,
} from "../src/features/voicings";
import { tonicOptions } from "../src/helpers/musicTheory";
import {
  fixture,
  arrangementFixtures as fixtures,
  guitarFor,
  lowToHighFrets,
  powerChords,
} from "./arrangement-fixtures";

const engine = createArrangementEngine();
const standard = guitarFor();
const requestFor = (
  progression: ArrangementRequest["progression"],
  policyId: ArrangementPolicyId,
  guitar = standard,
): ArrangementRequest => ({ progression, policyId, guitar });

const verifyArrangement = (
  arrangement: ResolvedArrangement,
  { progression, guitar, policyId }: ArrangementRequest,
) => {
  assert.equal(arrangement.source.id, progression.template.id);
  assert.equal(arrangement.form, progression.template.form);
  assert.equal(arrangement.policyId, policyId);
  assert.equal(arrangement.steps.length, progression.steps.length);
  assert.equal(
    arrangement.transitions.length,
    arrangement.steps.length - Number(arrangement.form === "sequence"),
  );
  assert.ok(Object.isFrozen(arrangement.steps));
  const audio = buildProgressionAudioPlan(arrangement.steps);
  const midi = guitar.registeredTuning.midiPitches;
  assert.equal(audio.available, Boolean(midi));
  let elapsedBeats = 0;

  for (const [i, step] of arrangement.steps.entries()) {
    const source = progression.steps[i];
    assert.equal(step.id, source.id);
    assert.equal(step.durationBeats, source.durationBeats);
    assert.deepEqual(step.originalChord, source.chord);
    if (policyId !== "reduce-to-power") {
      assert.deepEqual(step.chord, source.chord);
      assert.deepEqual(step.removedTones, []);
      assert.equal(arrangement.harmony, "preserved");
    }
    const { voicing, chord } = step;
    const diagnostic = arrangement.search.steps[i];
    const family = arrangementPolicies[policyId].voicing.requireFamily;
    if (family) assert.ok(voicing.families.includes(family));
    assert.equal(voicing.feasibility, "fingering-validated");
    assert.equal(voicing.stringCount, guitar.stringCount);
    assert.equal(voicing.strings.length, guitar.stringCount);
    assert.ok(Object.isFrozen(voicing.strings));
    assert.ok(Object.isFrozen(step.chord.tones));
    const sounding = voicing.strings.filter((state) => state.kind !== "muted");
    const roles = new Set(sounding.map(({ role }) => role));
    for (const tone of chord.tones) {
      if (tone.required) assert.ok(roles.has(tone.role));
      assert.equal(
        voicing.omissions.includes(tone.role),
        !roles.has(tone.role),
      );
      if (voicing.omissions.includes(tone.role))
        assert.ok(chord.formula.behavior.omittable.includes(tone.role));
    }
    if (family === "extended")
      assert.ok(
        sounding.some(({ role }) =>
          ["ninth", "eleventh", "thirteenth"].includes(role),
        ),
      );
    const frets = voicing.strings.map((string, index) => {
      assert.equal(string.stringIndex, index);
      assert.equal(string.openPitchClass, guitar.tuning[index]);
      if (string.kind === "muted") return null;
      assert.ok(string.fret >= diagnostic.effectiveFretRange.min);
      assert.ok(string.fret <= diagnostic.effectiveFretRange.max);
      assert.ok(string.fret <= guitar.fretCount);
      assert.equal(
        string.pitchClass,
        (guitar.tuning[index] + string.fret) % 12,
      );
      assert.ok(
        chord.tones.some(
          (tone) =>
            tone.role === string.role &&
            tone.pitchClass === string.pitchClass &&
            tone.name === string.noteName,
        ),
      );
      assert.equal(string.midi, midi ? midi[index] + string.fret : undefined);
      return string.fret;
    });
    const fingering = findVoicingFingering(frets, 4, family === "barre");
    assert.ok(fingering);
    assert.deepEqual(voicing.fingers, fingering.fingers);
    assert.deepEqual(voicing.barre, fingering.barre);
    // ChordDiagram consumes the same high-to-low string states and reverses them.
    const diagramFrets = frets.slice().reverse();
    assert.equal(
      lowToHighFrets(voicing),
      diagramFrets.map((fret) => fret ?? "x").join(" "),
    );
    assert.deepEqual(
      getVoicingFrettedPositions(voicing),
      new Set(
        frets.flatMap((fret, stringIndex) =>
          fret ? [`${stringIndex}-${fret}`] : [],
        ),
      ),
    );
    if (midi && audio.available) {
      const pitches = frets.flatMap((fret, index) =>
        fret === null ? [] : [midi[index] + fret],
      );
      assert.deepEqual(audio.events[i], {
        durationBeats: step.durationBeats,
        id: step.id,
        midi: pitches,
        startBeat: elapsedBeats,
      });
      assert.deepEqual(
        voicing.registeredPitches,
        pitches.slice().sort((a, b) => a - b),
      );
      assert.equal(voicing.bass?.midi, Math.min(...pitches));
      if (chord.bass)
        assert.equal(voicing.bass?.pitchClass, chord.bass.pitchClass);
      if (family === "power" && !chord.bass)
        assert.equal(voicing.bass?.pitchClass, chord.root.pitchClass);
      if (family === "drop-2") assert.ok(isDrop2PitchStructure(pitches));
      if (family === "spread-triad")
        assert.ok(Math.max(...pitches) - Math.min(...pitches) > 12);
    } else {
      assert.equal(voicing.bass, undefined);
      assert.equal(voicing.registeredPitches, undefined);
      assert.ok(
        !voicing.families.some((family) =>
          ["drop-2", "spread-triad", "triad-inversion"].includes(family),
        ),
      );
      if (chord.bass)
        assert.equal(sounding.at(-1)?.pitchClass, chord.bass.pitchClass);
    }
    const transition = arrangement.transitions[i];
    if (transition) {
      assert.equal(transition.fromStepId, step.id);
      assert.equal(
        transition.toStepId,
        arrangement.steps[(i + 1) % arrangement.steps.length].id,
      );
      assert.equal(transition.closesLoop, i === arrangement.steps.length - 1);
      if (midi) assert.ok(transition.musical);
      else assert.equal(transition.musical, null);
    }
    elapsedBeats += step.durationBeats;
  }
  if (audio.available) assert.equal(audio.totalBeats, elapsedBeats);
};

const available = (request: ArrangementRequest) => {
  const result = engine.generate(request);
  assert.equal(result.status, "available", JSON.stringify(result));
  if (result.status !== "available") throw new Error("Expected an arrangement");
  const ids = result.arrangements.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const arrangement of result.arrangements)
    verifyArrangement(arrangement, request);
  return result;
};

for (const [progression, names, policyId] of [
  [fixtures.am, ["Am", "F", "C", "G"], "smooth-voice-leading"],
  [fixtures.em, ["Em", "C", "G", "D"], "open-position"],
  [fixtures.cadence, ["C", "F", "G"], "movable-full"],
  [fixtures.cadence, ["C", "F", "G"], "validated-barre"],
  [fixtures.jazz, ["Dm7", "G7", "Cmaj7"], "drop-2"],
  [fixtures.modal, ["Dm", "G"], "compact-triad"],
  [fixtures.modal, ["Dm", "G"], "spread-triad"],
  [fixtures.applied, ["D7", "G", "C"], "smooth-voice-leading"],
  [fixtures.borrowed, ["C", "Fm", "C"], "smooth-voice-leading"],
  [fixtures.slash, ["C/E", "G/D", "C"], "smooth-voice-leading"],
  [fixtures.extended, ["Cmaj13", "F9", "G7(♭9)"], "extended"],
] as const) {
  assert.deepEqual(progression.chordNames, names);
  available(requestFor(progression, policyId));
}

const catalogEntry = getProgressionBySlug("axis-four");
assert.ok(catalogEntry);
available(
  requestFor(
    resolveProgression(catalogEntry, {
      currentKey: "C",
      currentScale: "major",
    }),
    "smooth-voice-leading",
  ),
);
const builderSource = resolveAuthoredProgression({
  version: authoredProgressionSchemaVersion,
  id: "builder-arrangement",
  name: "Builder arrangement",
  context: { tonic: "C", scale: "major" },
  form: "sequence",
  createdAt: "2026-10-16T00:00:00.000Z",
  updatedAt: "2026-10-16T00:00:00.000Z",
  steps: [
    { id: "builder-first", chord: { root: "C", formulaId: "major" } },
    { id: "builder-last", chord: { root: "G", formulaId: "major", bass: "B" } },
  ],
});
available(requestFor(builderSource, "compact-triad"));

const amRequest = requestFor(fixtures.am, "smooth-voice-leading");
const amResult = available(amRequest);
assert.ok(amResult.arrangements.length > 1);
const independent = generateProgressionArrangements(amRequest);
assert.equal(independent.status, "available");
if (independent.status === "available")
  assert.deepEqual(independent.arrangements, amResult.arrangements);
for (const [i, first] of amResult.arrangements.entries()) {
  for (const second of amResult.arrangements.slice(i + 1)) {
    assert.ok(
      first.steps.filter(
        (step, j) =>
          step.voicing.signature !== second.steps[j].voicing.signature,
      ).length >= 2,
    );
  }
}
const repeated = available(
  requestFor(fixtures.repeated, "compact-triad", guitarFor("7-drop-a", 12)),
);
assert.equal(repeated.metrics.candidateSearches, 4);
assert.equal(repeated.metrics.requestReuses, 4);
assert.equal(
  new Set(repeated.arrangements[0].steps.map(({ id }) => id)).size,
  8,
);

const uniqueTonics = new Map(
  tonicOptions.map(({ name, pitchClass }) => [pitchClass, name]),
);
assert.equal(uniqueTonics.size, 12);
for (const preset of registeredTuningPresets) {
  for (const [pitchClass, tonic] of uniqueTonics) {
    const progression = fixture("transposed-power-cadence", tonic, powerChords);
    const { arrangements } = available({
      ...requestFor(progression, "power", guitarFor(preset.id, 12)),
      maxArrangements: 1,
    });
    assert.deepEqual(
      arrangements[0].steps.map(({ chord }) => chord.root.pitchClass),
      [pitchClass, (pitchClass + 5) % 12, (pitchClass + 7) % 12],
    );
  }
}
const powerFixture = fixture("existing-power", "E", powerChords);
assert.equal(
  available(requestFor(powerFixture, "reduce-to-power")).arrangements[0]
    .harmony,
  "preserved",
);
const original = structuredClone(fixtures.em);
const reduced = available(requestFor(fixtures.em, "reduce-to-power"))
  .arrangements[0];
assert.equal(reduced.harmony, "transformed");
assert.deepEqual(
  reduced.steps.map(({ chord }) => chord.name),
  ["E5", "C5", "G5", "D5"],
);
assert.ok(
  reduced.steps.every(
    ({ removedTones }) =>
      removedTones.length === 1 && removedTones[0].role === "third",
  ),
);
assert.deepEqual(fixtures.em, original);
assert.ok(!Object.isFrozen(fixtures.em.steps[0].chord));
const reducedExtended = available(
  requestFor(fixtures.extended, "reduce-to-power"),
).arrangements[0];
assert.deepEqual(
  reducedExtended.steps[0].removedTones.map(({ role }) => role),
  ["third", "seventh", "ninth", "eleventh", "thirteenth"],
);
assert.equal(
  available(requestFor(fixtures.fifthBass, "reduce-to-power")).arrangements[0]
    .steps[0].chord.name,
  "C5/G",
);
for (const progression of [fixtures.slash, fixtures.diminished]) {
  const result = engine.generate(requestFor(progression, "reduce-to-power"));
  assert.equal(result.status, "unavailable");
  if (result.status === "unavailable")
    assert.equal(result.reason, "incompatible-power-reduction");
}

for (const [id, tuning] of [
  ["6-standard-e", [4, 0, 7, 2, 7, 2]],
  ["7-standard-b", [1, 11, 7, 2, 9, 4, 9]],
  ["8-standard-f-sharp", [4, 11, 7, 2, 9, 4, 11, 4]],
] as const) {
  const custom = {
    ...guitarFor(id, 12),
    tuning,
    registeredTuning: {
      status: "unregistered",
      reason: "pitch-class-only-custom",
      midiPitches: null,
      version: 1,
    },
  } as const;
  available(requestFor(fixtures.slash, "compact-triad", custom));
  for (const policy of [
    "smooth-voice-leading",
    "spread-triad",
    "drop-2",
  ] as const) {
    const result = engine.generate(requestFor(fixtures.am, policy, custom));
    assert.equal(result.status, "unsupported");
    if (result.status === "unsupported")
      assert.equal(result.reason, "register-required");
  }
}
const extended = available(
  requestFor(fixtures.extended, "extended", guitarFor("8-standard-f-sharp")),
);
assert.ok(extended.search.truncated);
assert.ok(extended.arrangements[0].steps[0].voicing.omissions.length > 0);
const impossible = engine.generate(requestFor(fixtures.jazz, "open-position"));
assert.equal(impossible.status, "unavailable");
assert.equal(impossible.search.truncated, false);
const onlyExtended = {
  ...fixtures.extended,
  steps: [
    fixtures.extended.steps[0],
    { ...fixtures.extended.steps[0], id: "repeat" },
  ],
};
const inconclusiveRequest = requestFor(
  onlyExtended,
  "open-position",
  guitarFor("8-standard-f-sharp"),
);
const inconclusive = engine.generate(inconclusiveRequest);
assert.equal(inconclusive.status, "incomplete-search");
assert.equal(inconclusive.search.truncated, true);
assert.equal(inconclusive.metrics.candidateSearches, 1);
assert.equal(inconclusive.metrics.requestReuses, 1);
assert.equal(engine.generate(inconclusiveRequest).metrics.candidateSearches, 1);
assert.equal(
  engine.generate(
    requestFor(
      fixtures.extended,
      "open-position",
      guitarFor("8-standard-f-sharp"),
    ),
  ).status,
  "unavailable",
);
assert.equal(
  engine.generate({ ...amRequest, maxArrangements: 0 }).status,
  "invalid",
);
assert.equal(
  engine.generate(
    requestFor(
      { ...fixtures.am, steps: [fixtures.am.steps[0], fixtures.am.steps[0]] },
      "power",
    ),
  ).status,
  "invalid",
);

const cache = createArrangementEngine({
  candidateCacheSize: 4,
  arrangementCacheSize: 1,
});
const cold = cache.generate(amRequest);
const warm = cache.generate(amRequest);
assert.equal(cold.metrics.candidateSearches, 4);
assert.equal(warm.metrics.arrangementCacheHit, true);
assert.equal(warm.metrics.candidateSearches, 0);
if (cold.status === "available" && warm.status === "available")
  assert.equal(warm.arrangements, cold.arrangements);
const edit = {
  ...amRequest,
  progression: {
    ...fixtures.am,
    steps: fixtures.am.steps.map((step, i) =>
      i === 0 ? { ...step, durationBeats: 8 } : step,
    ),
  },
};
const afterEdit = cache.generate(edit);
assert.equal(afterEdit.metrics.arrangementCacheHit, false);
assert.equal(afterEdit.metrics.candidateCacheHits, 4);
if (afterEdit.status === "available" && cold.status === "available") {
  assert.notEqual(afterEdit.arrangements[0].id, cold.arrangements[0].id);
  assert.equal(afterEdit.arrangements[0].steps[0].durationBeats, 8);
}
assert.equal(cache.generate(amRequest).metrics.arrangementCacheHit, false);
for (const guitar of [
  guitarFor("6-standard-e", 12),
  guitarFor("6-drop-d"),
  guitarFor("7-drop-a"),
  {
    ...standard,
    registeredTuning: {
      ...standard.registeredTuning,
      status: "verified" as const,
      midiPitches:
        standard.registeredTuning.midiPitches?.map((pitch) => pitch - 12) ?? [],
      id: "6-standard-e" as const,
      source: "preset-default" as const,
    },
  },
]) {
  const changed = cache.generate({ ...amRequest, guitar });
  assert.equal(changed.metrics.arrangementCacheHit, false);
  assert.equal(changed.metrics.candidateSearches, 4);
  if (changed.status === "available" && cold.status === "available") {
    assert.notEqual(
      changed.arrangements[0].guitarFingerprint,
      cold.arrangements[0].guitarFingerprint,
    );
    assert.notEqual(changed.arrangements[0].id, cold.arrangements[0].id);
  }
}
cache.clearCaches();
assert.equal(cache.generate(amRequest).metrics.candidateSearches, 4);
assert.equal(
  cache.generate({ ...amRequest, policyId: "compact-triad" }).metrics
    .candidateSearches,
  4,
);
assert.equal(cache.generate(amRequest).metrics.candidateSearches, 4);
const changedChord = {
  ...fixtures.am,
  steps: [
    { ...fixtures.am.steps[0], chord: fixtures.cadence.steps[1].chord },
    ...fixtures.am.steps.slice(1),
  ],
};
const afterChordEdit = cache.generate(
  requestFor(changedChord, "smooth-voice-leading"),
);
assert.equal(afterChordEdit.metrics.arrangementCacheHit, false);
assert.equal(afterChordEdit.metrics.candidateCacheHits, 3);
assert.equal(afterChordEdit.metrics.requestReuses, 1);
if (afterChordEdit.status === "available")
  assert.equal(afterChordEdit.arrangements[0].steps[0].chord.name, "F");

assert.deepEqual(matchRegisteredVoices([40, 55, 64], [43, 55, 60, 65]), {
  matches: [
    { fromMidi: 40, toMidi: 43 },
    { fromMidi: 55, toMidi: 55 },
    { fromMidi: 64, toMidi: 65 },
  ],
  meanVoiceMovement: 4 / 3,
  retainedVoices: 1,
  unmatchedVoices: 1,
  bassMovement: 3,
  upperMovement: 1,
});
const backward = matchRegisteredVoices([43, 55, 60, 65], [40, 55, 64]);
assert.deepEqual(
  backward.matches.map(({ fromMidi, toMidi }) => [fromMidi, toMidi]),
  [
    [43, 40],
    [55, 55],
    [65, 64],
  ],
);
assert.equal(matchRegisteredVoices([40, 52], [52, 64]).retainedVoices, 0);

const exhaustive = (graph: CandidateGraph) => {
  const paths = graph.grips.reduce<number[][]>(
    (paths, grips) =>
      paths.flatMap((path) => grips.map((_, i) => [...path, i])),
    [[]],
  );
  return paths
    .map((indices) => ({
      indices,
      cost:
        indices.reduce(
          (cost, index, step) =>
            cost +
            graph.grips[step][index] +
            (step > 0
              ? graph.transitions[step - 1][indices[step - 1]][index]
              : 0),
          0,
        ) + (graph.closure?.[indices[indices.length - 1]][indices[0]] ?? 0),
    }))
    .sort(
      (a, b) =>
        a.cost - b.cost ||
        JSON.stringify(a.indices).localeCompare(JSON.stringify(b.indices)),
    );
};
const chain = {
  grips: [
    [0, 2],
    [0, 0],
    [1, 0],
  ],
  transitions: [
    [
      [0, 4],
      [4, 0],
    ],
    [
      [0, 5],
      [3, 0],
    ],
  ],
};
const cycle = {
  ...chain,
  closure: [
    [12, 3],
    [4, 0],
  ],
};
assert.deepEqual(optimizeCandidateGraph(chain)[0], {
  indices: [0, 0, 0],
  cost: 1,
});
assert.deepEqual(optimizeCandidateGraph(cycle)[0], {
  indices: [1, 1, 1],
  cost: 2,
});
for (const graph of [
  chain,
  cycle,
  {
    grips: [
      [0, 0],
      [0, 0, 0],
    ],
    transitions: [
      [
        [1, 1, 0],
        [0, 0, 2],
      ],
    ],
  },
]) {
  const expected = exhaustive(graph);
  assert.deepEqual(
    optimizeCandidateGraph(graph),
    expected.filter(
      (path, i) =>
        expected.findIndex((other) => other.indices[0] === path.indices[0]) ===
        i,
    ),
  );
}

console.log(
  "Progression arrangements verified across 12 tonic pitch classes, nine registered tunings, and three pitch-class-only custom contexts.",
);
