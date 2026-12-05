import { useId } from "react";
import {
  describeVoicing,
  getVoicingPositionLabel,
  type PlayableVoicing,
} from "@/features/voicings";
import "./chordDiagram.scss";

export type ChordDiagramSize = "large" | "compact";

type ChordDiagramProps = {
  size?: ChordDiagramSize;
  tuningLabel: string;
  voicing: PlayableVoicing;
} & (
  | { variant?: "standard"; romanNumeral?: never }
  | { variant: "minimal"; romanNumeral: string }
);

const diagramWidth = 228;
const minimumDisplayedFretCount = 5;
const geometry = {
  standard: {
    height: 238,
    left: 42,
    right: 210,
    top: 48,
    gridHeight: 170,
    markerY: 27,
  },
  minimal: {
    height: 193,
    left: 48,
    right: 212,
    top: 32,
    gridHeight: 148,
    markerY: 15,
  },
} as const;

export default function ChordDiagram({
  size = "large",
  tuningLabel,
  voicing,
  variant = "standard",
  romanNumeral,
}: ChordDiagramProps) {
  const minimal = variant === "minimal";
  const {
    height: diagramHeight,
    left: gridLeft,
    right: gridRight,
    top: gridTop,
    gridHeight,
    markerY,
  } = geometry[variant];
  const getStringX = (index: number) =>
    voicing.stringCount <= 1
      ? (gridLeft + gridRight) / 2
      : gridLeft + ((gridRight - gridLeft) * index) / (voicing.stringCount - 1);
  const accessibilityId = useId();
  const captionId = `${accessibilityId}-caption`;
  const descriptionId = `${accessibilityId}-description`;
  const stringsLowToHigh = voicing.strings
    .slice(0, voicing.stringCount)
    .reverse();
  const startsAtNut = voicing.baseFret <= 1;
  const firstDisplayedFret = startsAtNut ? 1 : voicing.baseFret;
  const highestFret = voicing.strings.reduce(
    (highest, state) =>
      state.kind === "fretted" ? Math.max(highest, state.fret) : highest,
    firstDisplayedFret,
  );
  const displayedFretCount = Math.max(
    minimumDisplayedFretCount,
    highestFret - firstDisplayedFret + 1,
  );
  const fretHeight = gridHeight / displayedFretCount;
  const fretLineOffsets = Array.from(
    { length: displayedFretCount + 1 },
    (_, index) => index,
  );
  const gridBottom = gridTop + gridHeight;
  const dotRadius = minimal
    ? Math.min(9.5, fretHeight * 0.36)
    : Math.max(4, Math.min(8, fretHeight * 0.3));
  const rootRingRadius = dotRadius + Math.max(2, dotRadius * 0.375);
  const rootMarkSize = Math.max(5, Math.min(8, fretHeight * 0.42));
  const description = describeVoicing(voicing, tuningLabel);
  const fingersByString = new Map(
    voicing.fingers?.map(({ finger, stringIndex }) => [stringIndex, finger]),
  );

  return (
    <figure
      aria-describedby={descriptionId}
      aria-labelledby={captionId}
      className={`chordDiagram chordDiagram--${minimal ? variant : size}`}
    >
      <figcaption className="chordDiagram__caption" id={captionId}>
        <strong className="chordDiagram__name">{voicing.chordName}</strong>
        {minimal ? (
          <span className="chordDiagram__roman">{romanNumeral}</span>
        ) : (
          <span className="chordDiagram__meta">
            {getVoicingPositionLabel(voicing)} · {voicing.stringCount} strings
          </span>
        )}
      </figcaption>

      <svg
        aria-hidden="true"
        className="chordDiagram__graphic"
        focusable="false"
        viewBox={`0 0 ${diagramWidth} ${diagramHeight}`}
      >
        <text
          className="chordDiagram__positionLabel"
          dominantBaseline={minimal ? "central" : undefined}
          textAnchor={minimal ? "end" : undefined}
          x={minimal ? gridLeft - 11 : 4}
          y={
            minimal
              ? gridTop + fretHeight / 2
              : startsAtNut
                ? gridTop + 4
                : gridTop + fretHeight / 2 + 3
          }
        >
          {minimal
            ? firstDisplayedFret
            : startsAtNut
              ? "Nut"
              : `${firstDisplayedFret}fr`}
        </text>

        {fretLineOffsets.map((fretLineOffset) => {
          const y = gridTop + fretLineOffset * fretHeight;
          const isNut = startsAtNut && fretLineOffset === 0;

          return (
            <line
              className={`chordDiagram__fret ${
                isNut ? "chordDiagram__fret--nut" : ""
              }`}
              key={`fret-${fretLineOffset}`}
              x1={gridLeft}
              x2={gridRight}
              y1={y}
              y2={y}
            />
          );
        })}

        {stringsLowToHigh.map((state, presentationIndex) => {
          const x = getStringX(presentationIndex);

          return (
            <line
              className="chordDiagram__string"
              key={`string-${state.stringIndex}`}
              x1={x}
              x2={x}
              y1={gridTop}
              y2={gridBottom}
            />
          );
        })}

        {voicing.barre?.map(({ fret, fromStringIndex, toStringIndex }) => {
          const from = voicing.stringCount - 1 - fromStringIndex;
          const to = voicing.stringCount - 1 - toStringIndex;
          const y = gridTop + (fret - firstDisplayedFret + 0.5) * fretHeight;
          return (
            <line
              className="chordDiagram__barre"
              key={`${fromStringIndex}-${toStringIndex}-${fret}`}
              x1={getStringX(from)}
              x2={getStringX(to)}
              y1={y}
              y2={y}
            />
          );
        })}

        {stringsLowToHigh.map((state, presentationIndex) => {
          const x = getStringX(presentationIndex);

          if (state.kind === "muted" || state.kind === "open") {
            const markerClass = `chordDiagram__stringState chordDiagram__stringState--${state.kind}`;
            if (minimal) {
              return state.kind === "open" ? (
                <circle
                  className={markerClass}
                  cx={x}
                  cy={markerY}
                  key={state.stringIndex}
                  r={5}
                />
              ) : (
                <path
                  className={markerClass}
                  d={`M ${x - 4.5} ${markerY - 4.5} l 9 9 m 0 -9 l -9 9`}
                  key={state.stringIndex}
                />
              );
            }
            return (
              <text
                className={markerClass}
                key={`state-${state.stringIndex}`}
                textAnchor="middle"
                x={x}
                y={markerY}
              >
                {state.kind === "muted" ? "×" : "○"}
              </text>
            );
          }

          const fretOffset = state.fret - firstDisplayedFret;

          if (fretOffset < 0 || fretOffset >= displayedFretCount) {
            return null;
          }

          const y = gridTop + (fretOffset + 0.5) * fretHeight;
          const isRoot = !minimal && state.role === "root";
          const finger = minimal
            ? undefined
            : fingersByString.get(state.stringIndex);

          return (
            <g key={`state-${state.stringIndex}`}>
              {isRoot && (
                <circle
                  className="chordDiagram__rootRing"
                  cx={x}
                  cy={y}
                  r={rootRingRadius}
                />
              )}
              <circle
                className={`chordDiagram__dot ${
                  isRoot ? "chordDiagram__dot--root" : ""
                }`}
                cx={x}
                cy={y}
                r={dotRadius}
              />
              {(finger || isRoot) && (
                <text
                  className={
                    isRoot ? "chordDiagram__rootMark" : "chordDiagram__finger"
                  }
                  style={{ fontSize: rootMarkSize }}
                  textAnchor="middle"
                  x={x}
                  y={y + rootMarkSize * 0.4}
                >
                  {finger ?? "R"}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {!minimal && (
        <span className="chordDiagram__tuning" aria-hidden="true">
          {tuningLabel}
        </span>
      )}
      <p className="chordDiagram__description" id={descriptionId}>
        {minimal && `Diagram starts at fret ${firstDisplayedFret}. `}
        {description}
      </p>
    </figure>
  );
}
