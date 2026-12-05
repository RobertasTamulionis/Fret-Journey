import { performance } from "node:perf_hooks";
import { resolveRelativeChord } from "../src/features/progressions";
import {
  buildRegisteredTuningState,
  getRegisteredTuningPreset,
  getTuningPitchClasses,
} from "../src/features/tunings";
import {
  buildResolvedChordVoicingRequest,
  expandedVoicingPolicy,
  searchExpandedChordVoicings,
} from "../src/features/voicings";

const cases = [
  ["6-standard-e", "C", "major"],
  ["6-drop-d", "C", "dominant13"],
  ["7-drop-a", "A", "minor11"],
  ["8-drop-e", "E", "dominant7-sharp11"],
  ["8-standard-f-sharp", "C", "major13"],
  ["8-standard-f-sharp", "C", "dominant13"],
] as const;

const sample = (
  label: string,
  request: Parameters<typeof searchExpandedChordVoicings>[0],
  policy = expandedVoicingPolicy,
) => {
  for (let i = 0; i < 5; i++) searchExpandedChordVoicings(request, policy);
  const timings: number[] = [];
  let result = searchExpandedChordVoicings(request, policy);
  for (let i = 0; i < 25; i++) {
    const start = performance.now();
    result = searchExpandedChordVoicings(request, policy);
    timings.push(performance.now() - start);
  }
  timings.sort((a, b) => a - b);
  return {
    case: label,
    medianMs: timings[12].toFixed(2),
    p95Ms: timings[23].toFixed(2),
    maxMs: timings[24].toFixed(2),
    nodes: result.visitedNodes,
    checked: result.evaluatedGrips,
    returned: result.voicings.length,
    budgetHit: result.truncated,
  };
};

const rows = cases.map(([presetId, tonic, formulaId]) => {
  const preset = getRegisteredTuningPreset(presetId);
  const chord = resolveRelativeChord(
    { root: { degree: 1, alteration: 0 }, formulaId },
    tonic,
  );
  return sample(
    `${presetId} ${chord.name}`,
    buildResolvedChordVoicingRequest(chord, {
      fretCount: 24,
      registeredTuning: buildRegisteredTuningState(preset),
      stringCount: preset.stringCount,
      tuning: getTuningPitchClasses(preset),
    }),
  );
});
const cluster = resolveRelativeChord(
  { root: { degree: 1, alteration: 0 }, formulaId: "minor11" },
  "C",
);
rows.push(
  sample("8-string uniform C custom", {
    chordName: cluster.name,
    fretCount: 24,
    rootPitchClass: cluster.root.pitchClass,
    stringCount: 8,
    tones: cluster.tones,
    tuning: [0, 0, 0, 0, 0, 0, 0, 0],
  }),
);
const stress = resolveRelativeChord(
  { root: { degree: 1, alteration: 0 }, formulaId: "dominant7-sharp9" },
  "C",
);
rows.push(
  sample(
    "8-string clustered custom, broad policy",
    {
      chordName: stress.name,
      fretCount: 24,
      rootPitchClass: stress.root.pitchClass,
      stringCount: 8,
      tones: stress.tones,
      tuning: [10, 10, 10, 10, 10, 10, 10, 10],
    },
    {
      ...expandedVoicingPolicy,
      maxOccurrences: { root: 8, third: 8, fifth: 8, seventh: 8, ninth: 8 },
      maxInternalMutes: 7,
    },
  ),
);
console.table(rows);
