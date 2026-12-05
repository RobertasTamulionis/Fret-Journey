import { memo, useId, useMemo } from "react";
import FretboardNeck from "@/components/Fretboard/FretboardNeck";
import { formatImprovisationScale } from "@/features/improvisation/recommendScales";
import {
  getExplorerImprovisationScales,
  summarizeExplorerScaleReferences,
} from "@/features/progression-explorer/improvisationScales";
import type {
  ResolvedProgression,
  ResolvedProgressionStep,
} from "@/features/progressions";
import { getRegisteredTuningPreset } from "@/features/tunings";
import { formatPitchClass } from "@/helpers/musicTheory";
import type {
  PitchClass,
  RegisteredTuningState,
  TheoryScaleName,
} from "@/helpers/typesHelpers";

const scopeLabels = {
  "entire-progression": "Entire progression",
  pentatonic: "Simpler pentatonic option",
  blues: "Blues phrasing. Target chord tones as the harmony changes.",
};

const formatChordGroup = (steps: readonly ResolvedProgressionStep[]) =>
  steps.map(({ chord }) => chord.name).join(" – ");

const ExplorerScaleFretboard = memo(function ExplorerScaleFretboard({
  fretCount,
  name,
  root,
  scale,
  tuning,
  tuningLabels,
}: {
  fretCount: number;
  name: string;
  root: string;
  scale: TheoryScaleName;
  tuning: readonly PitchClass[];
  tuningLabels: readonly string[];
}) {
  return (
    <FretboardNeck
      accessibleLabel={`${name} fretboard`}
      accessibleSummary="Scale note names appear on open strings and across the frets. Each root is highlighted."
      currentKey={root}
      currentScale={scale}
      displayMode="notes"
      fretCount={fretCount}
      scaleReferenceTuningLabels={tuningLabels}
      tuning={tuning}
    />
  );
});

export default memo(function ExplorerImprovisationScales({
  fretCount,
  progression,
  reduceToPower,
  registeredTuning,
  tuning,
}: {
  fretCount: number;
  progression: ResolvedProgression;
  reduceToPower: boolean;
  registeredTuning: RegisteredTuningState;
  tuning: readonly PitchClass[];
}) {
  const headingId = useId();
  const { guidance, boards, chordToneGroups } = useMemo(() => {
    const guidance = getExplorerImprovisationScales(progression, reduceToPower);
    return { guidance, ...summarizeExplorerScaleReferences(guidance) };
  }, [progression, reduceToPower]);
  const tuningLabels = useMemo(
    () =>
      registeredTuning.status === "verified"
        ? [
            ...getRegisteredTuningPreset(registeredTuning.id).notesLowToHigh,
          ].reverse()
        : tuning.map(formatPitchClass),
    [registeredTuning, tuning],
  );
  const { framework, coveringScale, reduced, powerOnly } = guidance;
  return (
    <section
      aria-labelledby={headingId}
      className="progressionExplorer__improvisation"
    >
      <h2 id={headingId}>Improvisation scales</h2>
      {!coveringScale && (
        <p>No single suggested scale covers every chord tone.</p>
      )}
      {powerOnly && (
        <p>
          {reduced ? "Power-chord reduction" : "Power chords"} · Source context{" "}
          {formatImprovisationScale(framework)}.
        </p>
      )}
      {(boards.length > 0 || chordToneGroups.length > 0) && (
        <output className="fretboard__summary">
          {[
            ...boards.map(({ scale }) => formatImprovisationScale(scale)),
            ...chordToneGroups.map(
              ({ steps }) =>
                `${formatChordGroup(steps)} · Target the chord tones`,
            ),
          ].join(". ")}
        </output>
      )}
      {chordToneGroups.length > 0 && (
        <ul>
          {chordToneGroups.map(({ steps }) => (
            <li key={steps[0].id}>
              <strong>{formatChordGroup(steps)}</strong> · Target the chord
              tones
            </li>
          ))}
        </ul>
      )}
      {boards.length > 0 && (
        <div className="progressionExplorer__scaleReferences">
          {boards.map(({ scale, scopes, chordGroups }) => {
            const name = formatImprovisationScale(scale);
            return (
              <div
                className="progressionExplorer__scaleReference"
                key={`${scale.root}:${scale.scale}`}
              >
                <h3>{name}</h3>
                {scopes.length > 0 && (
                  <p>{scopes.map((scope) => scopeLabels[scope]).join(" · ")}</p>
                )}
                {chordGroups.length > 0 && (
                  <p>{chordGroups.map(formatChordGroup).join(" · ")}</p>
                )}
                <section
                  aria-label={`${name} fretboard scroll area`}
                  className="progressionExplorer__scaleScroll"
                  // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users must be able to scroll to higher frets.
                  tabIndex={0}
                >
                  <ExplorerScaleFretboard
                    fretCount={fretCount}
                    name={name}
                    root={scale.root}
                    scale={scale.scale}
                    tuning={tuning}
                    tuningLabels={tuningLabels}
                  />
                </section>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
});
