import assert from "node:assert/strict";
import { createArrangementEngine } from "../src/features/progression-arrangements";
import { buildProgressionAudioPlan } from "../src/features/progression-audio";
import {
  explorerReturnQuery,
  filterExplorerEntries,
  parseExplorerBrowseFilters,
  prepareExplorerSearch,
  serializeExplorerBrowseFilters,
} from "../src/features/progression-explorer/browsing";
import { explorerCollections } from "../src/features/progression-explorer/collections";
import {
  explorerProgressionPath,
  getExplorerCollection,
  getExplorerEntry,
} from "../src/features/progression-explorer/location";
import {
  explorerAlternativeLimit,
  explorerRequestIdentity,
  getCurrentExplorerResult,
  parseExplorerSelection,
  reconcileExplorerAlternative,
  serializeExplorerSelection,
} from "../src/features/progression-explorer/selection";
import { getExplorerArrangementMessage } from "../src/features/progression-explorer/styles";
import {
  getHarmonicSequenceIdentity,
  resolveProgression,
} from "../src/features/progressions";
import { getVoicingGuitarConfigurationKey } from "../src/features/voicings";
import { arrangementFixtures, guitarFor } from "./arrangement-fixtures";

assert.deepEqual(
  explorerCollections.map(({ id }) => id),
  ["classics", "minor-emotional", "rock-metal", "advanced-harmony"],
);
const entries = explorerCollections.flatMap(({ entries }) => entries);
assert.equal(entries.length, 501);
assert.equal(
  new Set(
    entries.map(({ progression }) => getHarmonicSequenceIdentity(progression)),
  ).size,
  500,
);
for (const collection of explorerCollections) {
  assert.equal(getExplorerCollection(collection.id), collection);
  for (const entry of collection.entries) {
    const [, , collectionId, progressionId] = explorerProgressionPath(
      collection.id,
      entry.progressionId,
    ).split("/");
    assert.equal(getExplorerEntry(collectionId, progressionId)?.entry, entry);
  }
}
assert.equal(getExplorerCollection("missing"), undefined);
assert.equal(getExplorerEntry("classics", "axis-four"), undefined);
assert.equal(
  getExplorerEntry("advanced-harmony", "progression-axis-four"),
  undefined,
);
const classic = getExplorerEntry("classics", "progression-axis-four");
const rock = getExplorerEntry("rock-metal", "progression-axis-four");
assert.ok(classic && rock);
assert.equal(classic.entry.progression, rock.entry.progression);
assert.notEqual(classic.entry.explanation, rock.entry.explanation);
assert.notEqual(classic.collection.id, rock.collection.id);

const fallback = { key: "A", style: "smooth-voice-leading", alternative: 1 };
for (const invalid of [
  "",
  "key=H&style=constructor&alt=5",
  "key=C&key=D&style=power&style=drop-2&alt=1&alt=2",
  "alt=02",
  "alt=1e0",
]) {
  assert.deepEqual(
    parseExplorerSelection(new URLSearchParams(invalid), "A"),
    fallback,
  );
}
const shared = parseExplorerSelection(
  new URLSearchParams("key=Bb&style=validated-barre&alt=2"),
  "A",
);
assert.deepEqual(shared, {
  key: "Bb",
  style: "validated-barre",
  alternative: 2,
});
assert.equal(
  serializeExplorerSelection(shared),
  "key=Bb&style=validated-barre&alt=2",
);
assert.deepEqual(
  parseExplorerSelection(
    new URLSearchParams(serializeExplorerSelection(shared)),
    "G",
  ),
  shared,
);
assert.deepEqual(reconcileExplorerAlternative(3, 0), {
  index: null,
  fellBack: false,
});
assert.deepEqual(reconcileExplorerAlternative(3, 2), {
  index: 0,
  fellBack: true,
});
assert.deepEqual(reconcileExplorerAlternative(3, 3), {
  index: 2,
  fellBack: false,
});

const standard = guitarFor();
const progression = resolveProgression(classic.entry.progression, {
  currentKey: shared.key,
  currentScale: "major",
});
const fingerprint = getVoicingGuitarConfigurationKey(standard);
const identity = explorerRequestIdentity(
  progression.template.id,
  shared,
  "major",
  fingerprint,
);
const differentKey = { ...shared, key: "D" } as const;
const differentStyle = { ...shared, style: "power" } as const;
const differentAlt = { ...shared, alternative: 4 };
assert.equal(
  explorerRequestIdentity(
    progression.template.id,
    differentAlt,
    "major",
    fingerprint,
  ),
  identity,
);
for (const changed of [differentKey, differentStyle]) {
  assert.notEqual(
    explorerRequestIdentity(
      progression.template.id,
      changed,
      "major",
      fingerprint,
    ),
    identity,
  );
}
const custom = {
  ...standard,
  tuning: [4, 11, 7, 2, 9, 2],
  registeredTuning: {
    status: "unregistered",
    reason: "pitch-class-only-custom",
    midiPitches: null,
    version: 1,
  },
} as const;
const lastResult = { identity, result: "existing grips" };
for (const guitar of [
  guitarFor("6-drop-d"),
  guitarFor("7-standard-b"),
  guitarFor("8-drop-e"),
  guitarFor("6-standard-e", 12),
  custom,
]) {
  const nextIdentity = explorerRequestIdentity(
    progression.template.id,
    shared,
    "major",
    getVoicingGuitarConfigurationKey(guitar),
  );
  assert.equal(getCurrentExplorerResult(nextIdentity, lastResult), null);
}
assert.equal(getCurrentExplorerResult(identity, lastResult), lastResult.result);

const first = createArrangementEngine().generate({
  progression,
  guitar: standard,
  policyId: shared.style,
  maxArrangements: explorerAlternativeLimit,
});
const reloaded = createArrangementEngine().generate({
  progression,
  guitar: standard,
  policyId: shared.style,
  maxArrangements: explorerAlternativeLimit,
});
assert.equal(first.status, "available");
assert.equal(reloaded.status, "available");
assert.ok(first.arrangements.length >= shared.alternative);
const arrangement = first.arrangements[shared.alternative - 1];
assert.equal(arrangement.id, reloaded.arrangements[shared.alternative - 1].id);
const playback = buildProgressionAudioPlan(arrangement.steps);
assert.ok(playback.available);
for (const [i, { voicing, id, durationBeats }] of arrangement.steps.entries()) {
  const diagramFrets = [...voicing.strings]
    .reverse()
    .map((string) => (string.kind === "muted" ? null : string.fret));
  const expectedMidi = diagramFrets
    .reverse()
    .flatMap((fret, index) =>
      fret === null
        ? []
        : [(standard.registeredTuning.midiPitches?.[index] ?? NaN) + fret],
    );
  assert.deepEqual(playback.events[i].midi, expectedMidi);
  assert.equal(playback.events[i].id, id);
  assert.equal(playback.events[i].durationBeats, durationBeats);
}

const engine = createArrangementEngine();
const unsupported = engine.generate({
  progression,
  guitar: custom,
  policyId: "smooth-voice-leading",
});
assert.equal(unsupported.status, "unsupported");
assert.match(
  getExplorerArrangementMessage(unsupported) ?? "",
  /verified octaves/,
);
const customGrips = engine.generate({
  progression,
  guitar: custom,
  policyId: "compact-triad",
});
assert.equal(customGrips.status, "available");
assert.equal(
  buildProgressionAudioPlan(customGrips.arrangements[0].steps).available,
  false,
);
const unavailable = engine.generate({
  progression,
  guitar: standard,
  policyId: "power",
});
assert.equal(unavailable.status, "unavailable");
assert.match(
  getExplorerArrangementMessage(unavailable) ?? "",
  /No complete arrangement/,
);
const firstExtended = arrangementFixtures.extended.steps[0];
const inconclusive = engine.generate({
  progression: {
    ...arrangementFixtures.extended,
    steps: [firstExtended, { ...firstExtended, id: "repeat-extension" }],
  },
  guitar: guitarFor("8-standard-f-sharp"),
  policyId: "open-position",
});
assert.equal(inconclusive.status, "incomplete-search");
assert.match(
  getExplorerArrangementMessage(inconclusive) ?? "",
  /may still be possible/,
);
assert.match(getExplorerArrangementMessage(null) ?? "", /Generating/);

console.log(
  "Explorer routes, URL restoration, guitar invalidation, stale results, and exact arrangement playback verified.",
);

const browserFilters = parseExplorerBrowseFilters(
  new URLSearchParams("q=+Flat+Nine+&difficulty=advanced&chords=3&mood=tense"),
);
assert.deepEqual(browserFilters, {
  q: "Flat Nine",
  difficulty: "advanced",
  chords: "3",
  mood: "tense",
});
const browseQuery = serializeExplorerBrowseFilters(browserFilters);
assert.equal(
  explorerReturnQuery(new URLSearchParams({ from: browseQuery })),
  browseQuery,
);
assert.equal(
  explorerReturnQuery(new URLSearchParams({ from: "//other.example?q=bad" })),
  "",
);
assert.deepEqual(
  parseExplorerBrowseFilters(
    new URLSearchParams("difficulty=wrong&chords=9&q=a&q=b"),
  ),
  {},
);
const searchRows = [
  {
    id: "matched",
    href: "/matched",
    title: "Flat Nine",
    explanation: "Altered cadence",
    formula: "ii – V7(♭9) – I",
    difficulty: "advanced",
    genre: ["jazz"],
    mood: ["tense"],
    framework: "Major",
    chords: 3,
  },
  {
    id: "other",
    href: "/other",
    title: "Wide Ninth",
    explanation: "Ninth color",
    formula: "I9 – IV9",
    difficulty: "intermediate",
    genre: ["blues"],
    mood: ["earthy"],
    framework: "Mixolydian",
    chords: 2,
  },
].map(prepareExplorerSearch);
assert.deepEqual(
  filterExplorerEntries(searchRows, browserFilters).map(({ id }) => id),
  ["matched"],
);
assert.equal(
  filterExplorerEntries(searchRows, {
    q: "V7(b9)",
    genre: "jazz",
    framework: "Major",
  }).length,
  1,
);
assert.equal(
  filterExplorerEntries(searchRows, { ...browserFilters, chords: "2" }).length,
  0,
);
