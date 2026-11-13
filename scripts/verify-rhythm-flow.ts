import {
  getNextRhythmPatternIndex,
  getRhythmBoundarySeconds,
  getRhythmPatterns,
  validateRhythmLibrary,
  validateRhythmPattern,
} from "../src/features/practice/rhythmFlow";

if (!validateRhythmLibrary())
  throw new Error(
    "Rhythm Flow library must contain 12 valid patterns per difficulty.",
  );
for (const difficulty of ["beginner", "advanced", "pro"] as const) {
  const patterns = getRhythmPatterns(difficulty);
  if (
    patterns.length !== 12 ||
    patterns.some((pattern) => !validateRhythmPattern(pattern))
  )
    throw new Error(`Invalid ${difficulty} Rhythm Flow patterns`);
}
console.log(
  "Rhythm Flow: 36 patterns validated (12 beginner, 12 advanced, 12 pro).",
);

const quarter = getRhythmPatterns("beginner")[0];
const eighth = getRhythmPatterns("beginner")[1];
const sixteenth = getRhythmPatterns("advanced")[0];
if (getRhythmBoundarySeconds(quarter, 1, 80) !== 3)
  throw new Error("4/4 at 80 BPM must last 3 seconds");
if (getRhythmBoundarySeconds(quarter, 2, 80) !== 6)
  throw new Error("Two bars at 80 BPM must last 6 seconds");
if (getRhythmBoundarySeconds(quarter, 4, 80) !== 12)
  throw new Error("Four bars at 80 BPM must last 12 seconds");
if (getRhythmBoundarySeconds({ beatsPerMeasure: 5 }, 1, 80) !== 3.75)
  throw new Error("5/4 boundary is incorrect");
if (getRhythmBoundarySeconds({ beatsPerMeasure: 3.5 }, 1, 80) !== 2.625)
  throw new Error("7/8 boundary is incorrect");
const ordered = [quarter.id, eighth.id, sixteenth.id];
if (
  ordered
    .map((_, index) => getNextRhythmPatternIndex(index, ordered.length, true))
    .join(",") !== "1,2,0"
)
  throw new Error("Ordered endless sequence does not cycle A -> B -> C -> A");
if (getNextRhythmPatternIndex(2, ordered.length, false) !== null)
  throw new Error("Non-endless sequence must stop after the final pattern");
console.log("Rhythm Flow: boundary and ordered progression timing validated.");
