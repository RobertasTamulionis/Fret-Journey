export type RhythmDifficulty = "beginner" | "advanced" | "pro";
export type RhythmEventKind = "hit" | "rest";

export type RhythmEvent = {
  beat: number;
  duration: number;
  kind: RhythmEventKind;
  accent?: boolean;
};

export type RhythmPattern = {
  id: string;
  title: string;
  difficulty: RhythmDifficulty;
  description: string;
  beatsPerMeasure: number;
  measures: number;
  events: RhythmEvent[];
};

const pattern = (
  difficulty: RhythmDifficulty,
  index: number,
  title: string,
  description: string,
  beatsPerMeasure: number,
  events: RhythmEvent[],
): RhythmPattern => ({
  id: `${difficulty}-${index + 1}`,
  title,
  difficulty,
  description,
  beatsPerMeasure,
  measures: 1,
  events,
});

const hit = (beat: number, duration: number, accent = false): RhythmEvent => ({
  beat,
  duration,
  kind: "hit",
  accent,
});
const rest = (beat: number, duration: number): RhythmEvent => ({
  beat,
  duration,
  kind: "rest",
});

export const rhythmPatterns: RhythmPattern[] = [
  ...[
    [
      "Quarter pulse",
      "Land on every beat",
      [hit(0, 1, true), hit(1, 1), hit(2, 1), hit(3, 1)],
    ],
    [
      "Eighth-note drive",
      "Even down-up motion",
      [
        hit(0, 0.5, true),
        hit(0.5, 0.5),
        hit(1, 0.5),
        hit(1.5, 0.5),
        hit(2, 0.5),
        hit(2.5, 0.5),
        hit(3, 0.5),
        hit(3.5, 0.5),
      ],
    ],
    [
      "Quarter / eighth",
      "A steady two-and-four answer",
      [
        hit(0, 1, true),
        hit(1, 0.5),
        hit(1.5, 0.5),
        hit(2, 1),
        hit(3, 0.5),
        hit(3.5, 0.5),
      ],
    ],
    [
      "Simple rests",
      "Leave space after the one",
      [hit(0, 1, true), rest(1, 1), hit(2, 0.5), hit(2.5, 0.5), rest(3, 1)],
    ],
    [
      "Basic rock",
      "Backbeat with a pickup",
      [
        hit(0, 0.5, true),
        rest(0.5, 0.5),
        hit(1, 0.5),
        hit(1.5, 0.5),
        hit(2, 0.5),
        rest(2.5, 0.5),
        hit(3, 0.5),
        hit(3.5, 0.5),
      ],
    ],
    [
      "Two-bar feel",
      "A predictable phrase",
      [hit(0, 1, true), hit(1.5, 0.5), hit(2, 0.5), hit(3, 1)],
    ],
    [
      "Anticipated four",
      "Push into the downbeat",
      [hit(0, 1, true), hit(1, 1), hit(2.5, 0.5), hit(3.5, 0.5)],
    ],
    [
      "Open space",
      "Contrast sound and silence",
      [
        hit(0, 0.5, true),
        rest(0.5, 1.5),
        hit(2, 0.5),
        hit(2.5, 0.5),
        rest(3, 1),
      ],
    ],
    [
      "Walking quarters",
      "Keep the pulse relaxed",
      [hit(0, 1, true), hit(1, 1), hit(2, 1), hit(3, 1)],
    ],
    [
      "Backbeat",
      "Emphasize beats two and four",
      [
        hit(0, 0.5, true),
        rest(0.5, 0.5),
        hit(1, 1, true),
        hit(2, 0.5),
        rest(2.5, 0.5),
        hit(3, 1, true),
      ],
    ],
    [
      "Pickup",
      "Start before the bar",
      [rest(0, 0.5), hit(0.5, 0.5), hit(1, 1, true), hit(2, 1), hit(3, 1)],
    ],
    [
      "Steady hands",
      "A final beginner checkpoint",
      [
        hit(0, 0.5, true),
        hit(0.5, 0.5),
        hit(1, 1),
        hit(2, 0.5),
        hit(2.5, 0.5),
        hit(3, 1),
      ],
    ],
  ].map((x, i) =>
    pattern(
      "beginner",
      i,
      x[0] as string,
      x[1] as string,
      4,
      x[2] as RhythmEvent[],
    ),
  ),
  ...[
    [
      "Sixteenth engine",
      [0, 0.25, 0.5, 0.75, 1.5, 1.75, 2, 2.25, 3, 3.25, 3.5, 3.75],
    ],
    ["Dotted push", [0, 0.75, 1.5, 2.25, 3]],
    ["Offbeat accents", [0.5, 1.5, 2.5, 3.5]],
    ["Syncopated answer", [0, 1.75, 2.5, 3.25]],
    ["Gapped sixteenths", [0, 0.5, 0.75, 1.5, 2, 2.75, 3.5]],
    ["Gallop", [0, 0.25, 0.5, 1, 1.25, 1.5, 2, 2.25, 2.5, 3, 3.25, 3.5]],
    [
      "Triplet flow",
      [0, 1 / 3, 2 / 3, 1, 4 / 3, 5 / 3, 2, 7 / 3, 8 / 3, 3, 10 / 3, 11 / 3],
    ],
    ["Triplet rests", [0, 2 / 3, 1, 5 / 3, 2, 8 / 3, 3]],
    ["Late snare", [0, 1.5, 2, 3.5]],
    [
      "Sixteenth climb",
      [0, 0.25, 0.75, 1, 1.25, 1.75, 2, 2.5, 2.75, 3.25, 3.5, 3.75],
    ],
    ["Dotted gallop", [0, 0.75, 1, 1.75, 2, 2.75, 3, 3.75]],
    ["Broken drive", [0, 0.5, 1.25, 1.5, 2.25, 2.5, 3.25, 3.5]],
  ].map((x, i) =>
    pattern(
      "advanced",
      i,
      x[0] as string,
      "Control the groove",
      4,
      (x[1] as number[]).map((b, j) => hit(b, 0.25, j % 4 === 0)),
    ),
  ),
  ...[
    [
      "3 over 4",
      4,
      [0, 1 / 3, 2 / 3, 1, 4 / 3, 5 / 3, 2, 7 / 3, 8 / 3, 3, 10 / 3, 11 / 3],
    ],
    ["Hemiola", 4, [0, 2 / 3, 4 / 3, 2, 8 / 3, 10 / 3]],
    ["Five four", 5, [0, 1, 2, 3, 4]],
    ["Seven eight", 3.5, [0, 0.5, 1.5, 2, 3]],
    ["Displaced one", 4, [0.25, 1.25, 2.25, 3.25]],
    ["Metal grid", 4, [0, 0.25, 0.5, 1.25, 1.5, 2.75, 3, 3.25]],
    ["Triplet switch", 4, [0, 0.333, 0.667, 1, 1.5, 2, 2.5, 3, 3.5]],
    ["Five-step accent", 4, [0, 0.75, 1.5, 2.25, 3]],
    ["Negative space", 4, [0, 0.25, 1.75, 2, 3.25]],
    ["Seven pulse", 3.5, [0, 0.5, 1, 1.5, 2, 2.5, 3]],
    ["Progressive riff", 4, [0, 0.25, 0.75, 1.5, 1.75, 2.5, 3, 3.75]],
    ["Final ascent", 4, [0, 0.5, 0.75, 1.25, 2, 2.25, 3, 3.5, 3.75]],
  ].map((x, i) =>
    pattern(
      "pro",
      i,
      x[0] as string,
      "Master the pulse",
      x[1] as number,
      (x[2] as number[]).map((b, j) => hit(b, 0.25, j === 0)),
    ),
  ),
];

export const getRhythmPatterns = (difficulty: RhythmDifficulty) =>
  rhythmPatterns.filter((p) => p.difficulty === difficulty);
export const rhythmPatternLengthBeats = (p: RhythmPattern) =>
  p.beatsPerMeasure * p.measures;
export const validateRhythmPattern = (p: RhythmPattern) =>
  p.events.every(
    (e) =>
      e.beat >= 0 &&
      e.duration > 0 &&
      e.beat + e.duration <= rhythmPatternLengthBeats(p),
  );
export const validateRhythmLibrary = () =>
  (["beginner", "advanced", "pro"] as RhythmDifficulty[]).every(
    (d) =>
      getRhythmPatterns(d).length === 12 &&
      getRhythmPatterns(d).every(validateRhythmPattern),
  );

export const getRhythmBoundarySeconds = (
  pattern: Pick<RhythmPattern, "beatsPerMeasure">,
  bars: number,
  bpm: number,
) => pattern.beatsPerMeasure * bars * (60 / bpm);

export const getRhythmEventOnsetSeconds = (
  event: Pick<RhythmEvent, "beat">,
  bpm: number,
) => event.beat * (60 / bpm);

export const getNextRhythmPatternIndex = (
  currentIndex: number,
  patternCount: number,
  endless: boolean,
): number | null => {
  const nextIndex = currentIndex + 1;
  if (nextIndex < patternCount) return nextIndex;
  return endless ? 0 : null;
};
