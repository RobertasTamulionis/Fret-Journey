import { getRelativeDegreeOffset } from "./resolver";
import type { ProgressionTemplate } from "./types";

type ProgressionSequence = Pick<ProgressionTemplate, "form" | "steps">;

const getSequenceIdentity = (
  progression: ProgressionSequence,
  includeRhythm: boolean,
): string => {
  const tokens = progression.steps.map(({ chord, durationBeats }) =>
    [
      getRelativeDegreeOffset(chord.root),
      chord.formulaId,
      chord.bass ? getRelativeDegreeOffset(chord.bass) : "-",
      ...(includeRhythm ? [durationBeats] : []),
    ].join(":"),
  );
  const ordered = tokens.join(">");
  const canonical =
    progression.form === "loop"
      ? (tokens
          .map((_, index) =>
            [...tokens.slice(index), ...tokens.slice(0, index)].join(">"),
          )
          .sort()[0] ?? ordered)
      : ordered;
  return `${progression.form}|${canonical}`;
};

export const getHarmonicSequenceIdentity = (
  progression: ProgressionSequence,
): string => getSequenceIdentity(progression, false);

export const getRhythmicSequenceIdentity = (
  progression: ProgressionSequence,
): string => getSequenceIdentity(progression, true);
