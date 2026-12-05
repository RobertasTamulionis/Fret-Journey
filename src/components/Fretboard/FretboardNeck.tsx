"use client";

import { type CSSProperties, useId } from "react";
import type { PitchClassContextMap } from "@/features/musical-context";
import {
  buildFretPositions,
  formatNoteName,
  formatPitchClass,
  guitarStringIds,
} from "@/helpers/fretboardHelpers";
import type {
  FretboardDisplayMode,
  PitchClass,
  ScaleDegree,
  ScaleDegreeLabel,
  TheoryScaleName,
} from "@/helpers/typesHelpers";
import FretboardNumbers from "../FretboardNumbers/FretboardNumbers";
import Tuning from "../Tuning/Tuning";
import "./fretboard.scss";

export type ChordVisualization = {
  tones: readonly {
    intervalName: string;
    pitchClass: PitchClass;
    role: string;
  }[];
};

export type FretboardVisualizationMode =
  | "standard"
  | "all-chord-tones"
  | "improvisation"
  | "selected-voicing"
  | "melodic-target";

export type FretboardPitchEmphasis = {
  readonly kind: "connection" | "objective-target";
  readonly label?: string;
};

export type FretboardNeckProps = {
  accessibleLabel?: string;
  accessibleSummary?: string;
  cagedAnchorLabel?: string;
  cagedAnchorPositions?: ReadonlySet<string>;
  chord?: ChordVisualization;
  currentKey: string;
  currentScale: TheoryScaleName;
  displayMode: FretboardDisplayMode;
  exactPositions?: ReadonlySet<string>;
  highlightedOpenStringIndexes?: ReadonlySet<number>;
  fretCount: number;
  pitchClassContexts?: PitchClassContextMap;
  pitchClassEmphasis?: ReadonlyMap<PitchClass, FretboardPitchEmphasis>;
  shapeIndex?: number;
  shapePositions?: ReadonlySet<string>;
  scaleReferenceTuningLabels?: readonly string[];
  tuning: readonly PitchClass[];
  visualizationMode?: FretboardVisualizationMode;
};

const supportedChordToneRoles = new Set([
  "root",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "ninth",
]);

const defaultSummaries: Record<FretboardVisualizationMode, string> = {
  "all-chord-tones":
    "Every matching chord pitch class is shown across the neck. This is a pitch-class map, not a playable chord grip.",
  improvisation:
    "Scale notes and active chord tones are shown across the neck. Objective targets and next-chord connections receive additional emphasis.",
  "selected-voicing":
    "Only the exact fretted positions belonging to the selected playable voicing are shown.",
  "melodic-target":
    "Only the exact melodic target position is shown. This target is independent of the selected chord grip.",
  standard:
    "Scale notes and the selected fretboard labels are shown across the neck.",
};

const getSpokenScaleDegree = (degreeLabel: ScaleDegreeLabel): string => {
  if (degreeLabel.startsWith("b")) {
    return `flat ${degreeLabel.slice(1)}`;
  }

  return degreeLabel;
};

const getScaleDegreeClassName = (scaleDegree?: ScaleDegree): string =>
  scaleDegree ? `fretboard__fret-piece--note-${scaleDegree}` : "";

const getLabelSizeClassName = (label?: string): string =>
  label && label.length > 2 ? "fretboard__fret-piece--double-note" : "";

const getChordToneRoleClassName = (role: string): string =>
  supportedChordToneRoles.has(role) ? role : "other";

export default function FretboardNeck({
  accessibleLabel = "Interactive guitar fretboard",
  accessibleSummary,
  cagedAnchorLabel,
  cagedAnchorPositions,
  chord,
  currentKey,
  currentScale,
  displayMode,
  exactPositions,
  highlightedOpenStringIndexes,
  fretCount,
  pitchClassContexts,
  pitchClassEmphasis,
  scaleReferenceTuningLabels,
  shapeIndex = 0,
  shapePositions,
  tuning,
  visualizationMode = "standard",
}: FretboardNeckProps) {
  const summaryId = useId();
  const showOpenFrets = scaleReferenceTuningLabels !== undefined;
  const fretPositions = buildFretPositions(
    tuning,
    fretCount,
    currentKey,
    currentScale,
    showOpenFrets ? 0 : 1,
  );
  const summary =
    accessibleSummary ??
    (visualizationMode === "standard" && displayMode === "chord-tones"
      ? "Every matching selected-chord pitch class is shown across the neck, with other scale tones subdued. This is a pitch-class map, not a playable chord grip."
      : defaultSummaries[visualizationMode]);
  const showsHarmonicContext =
    (visualizationMode === "all-chord-tones" ||
      visualizationMode === "improvisation") &&
    Boolean(pitchClassContexts);

  const getChordTone = (pitchClass: PitchClass) =>
    chord?.tones.find((tone) => tone.pitchClass === pitchClass);

  const getFretLabel = (
    pitchClass: PitchClass,
    noteName?: string,
    scaleDegree?: ScaleDegree,
    degreeLabel?: ScaleDegreeLabel,
    intervalName?: string,
  ): string | undefined => {
    const chordTone = getChordTone(pitchClass);
    const emphasis = pitchClassEmphasis?.get(pitchClass);

    if (visualizationMode === "improvisation" && emphasis?.label) {
      return emphasis.label;
    }

    if (showsHarmonicContext) {
      if (chordTone) {
        return chordTone.intervalName;
      }

      return pitchClassContexts?.get(pitchClass)?.scale.tone?.degreeLabel;
    }

    if (visualizationMode !== "standard") {
      return chordTone?.intervalName ?? formatPitchClass(pitchClass);
    }

    if (displayMode === "chord-tones") {
      if (chordTone) {
        return chordTone.intervalName;
      }

      return scaleDegree && noteName ? formatNoteName(noteName) : undefined;
    }

    if (!scaleDegree) {
      return undefined;
    }

    if (displayMode === "degrees") {
      return degreeLabel;
    }

    if (displayMode === "intervals") {
      return intervalName;
    }

    return noteName ? formatNoteName(noteName) : undefined;
  };

  const getHarmonicContextClassName = (pitchClass: PitchClass): string => {
    if (!showsHarmonicContext) {
      return "";
    }

    const context = pitchClassContexts?.get(pitchClass);

    if (!context) {
      return "";
    }

    return [
      "fretboard__fret-piece--harmonic-context",
      context.scale.inScale ? "fretboard__fret-piece--harmonic-scale-tone" : "",
      context.chord.isChordTone
        ? "fretboard__fret-piece--harmonic-chord-tone"
        : "",
      context.isScaleTonic ? "fretboard__fret-piece--harmonic-scale-tonic" : "",
      context.isChordRoot ? "fretboard__fret-piece--harmonic-chord-root" : "",
      context.isScaleColorDegree
        ? "fretboard__fret-piece--harmonic-scale-color"
        : "",
    ]
      .filter(Boolean)
      .join(" ");
  };

  const getChordToneClassName = (
    pitchClass: PitchClass,
    isScaleNote: boolean,
  ): string => {
    const shouldStyleChordTones =
      visualizationMode !== "standard" || displayMode === "chord-tones";

    if (!shouldStyleChordTones) {
      return "";
    }

    const chordTone = getChordTone(pitchClass);

    if (!chordTone) {
      return visualizationMode === "standard" && isScaleNote
        ? "fretboard__fret-piece--muted"
        : "";
    }

    const roleClassName = getChordToneRoleClassName(chordTone.role);

    return `fretboard__fret-piece--chord-tone fretboard__fret-piece--chord-${roleClassName}`;
  };

  return (
    <section
      aria-describedby={summaryId}
      aria-label={accessibleLabel}
      className={
        showOpenFrets ? "fretboard fretboard--scale-reference" : "fretboard"
      }
      data-fret-count={fretCount}
      style={{ "--string-count": tuning.length } as CSSProperties}
    >
      <p className="fretboard__summary" id={summaryId}>
        {summary}
      </p>
      {!showOpenFrets && (
        <Tuning
          highlightedOpenStringIndexes={highlightedOpenStringIndexes}
          key={tuning.length}
          pitchClassEmphasis={pitchClassEmphasis}
        />
      )}
      <div className="fretboard__notes">
        {fretPositions.map((stringPositions, stringIndex) => (
          <div
            className={`fretboard__string s-${stringIndex + 1}`}
            key={guitarStringIds[stringIndex]}
          >
            {stringPositions.map(
              ({
                degreeLabel,
                fret,
                intervalName,
                noteName,
                pitchClass,
                scaleDegree,
              }) => {
                const positionKey = `${stringIndex}-${fret}`;
                const pitchClassContext = pitchClassContexts?.get(pitchClass);
                const isScaleNote = showsHarmonicContext
                  ? Boolean(pitchClassContext?.scale.inScale)
                  : Boolean(scaleDegree);
                const isChordTone = showsHarmonicContext
                  ? Boolean(pitchClassContext?.chord.isChordTone)
                  : Boolean(getChordTone(pitchClass));
                const isExactPosition = Boolean(
                  exactPositions?.has(positionKey),
                );
                const pitchEmphasis = pitchClassEmphasis?.get(pitchClass);
                const isVisibleNote =
                  visualizationMode === "selected-voicing" ||
                  visualizationMode === "melodic-target"
                    ? isExactPosition
                    : visualizationMode === "all-chord-tones" ||
                        visualizationMode === "improvisation"
                      ? showsHarmonicContext
                        ? isScaleNote || isChordTone || Boolean(pitchEmphasis)
                        : isChordTone
                      : isScaleNote ||
                        (displayMode === "chord-tones" && isChordTone);
                const isCagedAnchor =
                  visualizationMode === "standard" &&
                  cagedAnchorPositions?.has(positionKey);
                const fretLabel = isVisibleNote
                  ? getFretLabel(
                      pitchClass,
                      noteName,
                      scaleDegree,
                      degreeLabel,
                      intervalName,
                    )
                  : undefined;
                const shapeClassName =
                  visualizationMode === "standard" &&
                  shapePositions?.has(positionKey)
                    ? `fretboard__fret-piece--S${shapeIndex + 1}`
                    : "";
                const chordToneClassName = isVisibleNote
                  ? showsHarmonicContext
                    ? ""
                    : getChordToneClassName(pitchClass, isScaleNote)
                  : "";
                const harmonicContextClassName = isVisibleNote
                  ? getHarmonicContextClassName(pitchClass)
                  : "";
                const emphasisClassName = pitchEmphasis
                  ? `fretboard__fret-piece--improv-${pitchEmphasis.kind}`
                  : "";
                const noteClassName = `
                  fretboard__fret-piece
                  ${isVisibleNote ? "fretboard__fret-piece--note" : ""}
                  ${isVisibleNote ? getScaleDegreeClassName(scaleDegree) : ""}
                  ${getLabelSizeClassName(fretLabel)}
                  ${shapeClassName}
                  ${chordToneClassName}
                  ${harmonicContextClassName}
                  ${emphasisClassName}
                `;

                return (
                  <div
                    className={noteClassName}
                    data-note={fretLabel}
                    data-open-string={
                      fret === 0
                        ? scaleReferenceTuningLabels?.[stringIndex]
                        : undefined
                    }
                    key={positionKey}
                  >
                    {fret === 0 && (
                      <span className="fretboard__open-tuning">
                        {scaleReferenceTuningLabels?.[stringIndex]}
                      </span>
                    )}
                    {showOpenFrets && fretLabel && (
                      <span className="fretboard__summary">
                        {`${fretLabel}${scaleDegree === 1 ? ", root" : ""}, string ${stringIndex + 1}, ${fret === 0 ? "open" : `fret ${fret}`}`}
                      </span>
                    )}
                    {isCagedAnchor && cagedAnchorLabel && degreeLabel && (
                      <span
                        aria-label={`${cagedAnchorLabel} chord anchor at string ${stringIndex + 1}, fret ${fret}, scale degree ${getSpokenScaleDegree(degreeLabel)}`}
                        className="fretboard__caged-anchor-ring"
                        role="img"
                      />
                    )}
                  </div>
                );
              },
            )}
          </div>
        ))}
      </div>
      <FretboardNumbers fretCount={fretCount} />
    </section>
  );
}
