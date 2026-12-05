"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { memo, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import ChordDiagram from "@/components/ChordDiagram/ChordDiagram";
import ProgressionPlayback from "@/components/ProgressionPlayback/ProgressionPlayback";
import Select from "@/components/ui/Select/Select";
import {
  type ArrangementPolicyId,
  arrangementPolicies,
} from "@/features/progression-arrangements";
import {
  buildProgressionAudioPlan,
  type ProgressionAudioPlan,
} from "@/features/progression-audio";
import { explorerReturnQuery } from "@/features/progression-explorer/browsing";
import {
  type ExplorerSelection,
  explorerAlternativeLimit,
  explorerRequestIdentity,
  parseExplorerSelection,
  reconcileExplorerAlternative,
  serializeExplorerSelection,
} from "@/features/progression-explorer/selection";
import {
  explorerStyles,
  getExplorerArrangementMessage,
} from "@/features/progression-explorer/styles";
import { useExplorerArrangement } from "@/features/progression-explorer/useExplorerArrangement";
import {
  isScaleName,
  type ProgressionTemplate,
  resolveProgression,
} from "@/features/progressions";
import { getVoicingGuitarConfigurationKey } from "@/features/voicings";
import { getTuningLabel } from "@/helpers/fretboardHelpers";
import { tonicOptions } from "@/helpers/musicTheory";
import { setKey } from "@/lib/redux/slices/fretboardSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/store";
import ExplorerImprovisationScales from "./ExplorerImprovisationScales";
import ExplorerInstrument from "./ExplorerInstrument";

const ArrangementDiagram = memo(ChordDiagram);

const keyOptions = tonicOptions.map(({ name, label }) => ({
  value: name,
  label,
}));

export default function ExplorerWorkspace({
  template,
}: {
  template: ProgressionTemplate;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const dispatch = useAppDispatch();
  const {
    currentKey,
    currentScale,
    fretCount,
    registeredTuning,
    stringCount,
    tuning,
  } = useAppSelector((state) => state.fretboard);
  const [fallbackKey] = useState(currentKey);
  const selection = parseExplorerSelection(searchParams, fallbackKey);
  const { key, style, alternative } = selection;
  const withReturnQuery = (musical: string, from: string) =>
    from ? `${musical}&${new URLSearchParams({ from })}` : musical;
  const canonicalQuery = withReturnQuery(
    serializeExplorerSelection(selection),
    explorerReturnQuery(searchParams),
  );

  useEffect(() => {
    if (key !== currentKey) dispatch(setKey(key));
  }, [currentKey, dispatch, key]);

  useEffect(() => {
    if (canonicalQuery === query || window.location.pathname !== pathname)
      return;
    if (new URLSearchParams(window.location.search).toString() !== query)
      return;
    window.history.replaceState(null, "", `${pathname}?${canonicalQuery}`);
  }, [canonicalQuery, pathname, query]);

  const updateSelection = (
    change: Partial<ExplorerSelection>,
    historyMode: "pushState" | "replaceState" = "pushState",
  ) => {
    // Read the current address so quick consecutive actions compose even
    // before the App Router commits its query subscription update.
    const params = new URLSearchParams(window.location.search);
    const current = parseExplorerSelection(params, fallbackKey);
    const nextSelection = serializeExplorerSelection({ ...current, ...change });
    const next = withReturnQuery(nextSelection, explorerReturnQuery(params));
    if (nextSelection !== serializeExplorerSelection(current)) {
      window.history[historyMode](null, "", `${pathname}?${next}`);
    }
  };

  const scale = isScaleName(template.tonalFramework)
    ? template.tonalFramework
    : currentScale;
  const progression = useMemo(
    () =>
      resolveProgression(template, { currentKey: key, currentScale: scale }),
    [key, scale, template],
  );
  const guitar = useMemo(
    () => ({ fretCount, registeredTuning, stringCount, tuning }),
    [fretCount, registeredTuning, stringCount, tuning],
  );
  const guitarFingerprint = getVoicingGuitarConfigurationKey(guitar);
  const requestIdentity = explorerRequestIdentity(
    template.id,
    selection,
    scale,
    guitarFingerprint,
  );
  const request = useMemo(
    () => ({
      progression,
      guitar,
      policyId: style,
      maxArrangements: explorerAlternativeLimit,
    }),
    [progression, guitar, style],
  );
  const result = useExplorerArrangement(requestIdentity, request);
  const arrangements =
    result?.status === "available" ? result.arrangements : undefined;
  const count = arrangements?.length ?? 0;
  const { index, fellBack } = reconcileExplorerAlternative(alternative, count);
  const [pendingSelection, setPendingSelection] = useState<{
    requestIdentity: string;
    index: number;
  } | null>(null);
  const selectedIndex =
    pendingSelection?.requestIdentity === requestIdentity
      ? pendingSelection.index
      : index;
  const selected =
    selectedIndex === null ? undefined : arrangements?.[selectedIndex];

  useEffect(() => {
    if (
      pendingSelection &&
      (pendingSelection.requestIdentity !== requestIdentity ||
        pendingSelection.index + 1 === alternative)
    ) {
      setPendingSelection(null);
    }
  }, [alternative, pendingSelection, requestIdentity]);

  const playArrangement = (rowIndex: number, start: () => void) => {
    if (rowIndex !== selectedIndex) {
      // Apply the new plan before starting, within the same audio user gesture.
      flushSync(() =>
        setPendingSelection({ requestIdentity, index: rowIndex }),
      );
    }
    updateSelection({ alternative: rowIndex + 1 }, "replaceState");
    start();
  };
  const message = getExplorerArrangementMessage(result);
  const plan = useMemo<ProgressionAudioPlan>(
    () =>
      selected
        ? buildProgressionAudioPlan(selected.steps)
        : {
            available: false,
            events: [],
            totalBeats: 0,
            reason:
              "Playback is available once the selected arrangement is ready.",
          },
    [selected],
  );
  const tuningLabel = getTuningLabel(stringCount, registeredTuning);
  const styles = (Object.keys(explorerStyles) as ArrangementPolicyId[]).map(
    (value) => ({
      value,
      label: explorerStyles[value].label,
      description:
        arrangementPolicies[value].requiresRegister &&
        registeredTuning.status !== "verified"
          ? "Requires verified tuning octaves."
          : explorerStyles[value].description,
    }),
  );
  const transformed = arrangements?.find(
    (arrangement) => arrangement.harmony === "transformed",
  );
  return (
    <div className="progressionExplorer__workspace">
      <div className="progressionExplorer__settings">
        <Select
          label="Key"
          onChange={(key) => updateSelection({ key, alternative: 1 })}
          options={keyOptions}
          value={key}
        />
        <Select
          label="Arrangement style"
          onChange={(style) => updateSelection({ style, alternative: 1 })}
          options={styles}
          value={style}
        />
        <ExplorerInstrument
          label={`${stringCount} strings · ${tuningLabel} · ${fretCount} frets`}
        />
      </div>

      <section
        aria-label="Chord shapes"
        className="progressionExplorer__arrangement"
      >
        <div aria-live="polite" className="progressionExplorer__notices">
          {message && <p>{message}</p>}
          {fellBack && (
            <p>
              Bookmarked arrangement {alternative} is unavailable for this
              setup. Playback defaults to arrangement 1.
            </p>
          )}
          {transformed && (
            <p>
              <strong>Reduced harmony.</strong>{" "}
              {transformed.steps.map(({ chord }) => chord.name).join(" – ")}{" "}
              keeps the roots and fifths of the original progression.
            </p>
          )}
        </div>
        <ProgressionPlayback
          guitarConfigurationKey={guitarFingerprint}
          initialLoop={template.form === "loop"}
          plan={plan}
          showReadyStatus={false}
          transportIdentity={selected?.id ?? requestIdentity}
          renderTransport={({ snapshot, start, resume, pause, stop }) => (
            <div
              aria-busy={result === null}
              className="progressionExplorer__arrangementList"
            >
              {arrangements?.map((arrangement, rowIndex) => {
                const isSelected = selectedIndex === rowIndex;
                const phase = isSelected ? snapshot.phase : "idle";
                const action =
                  phase === "playing"
                    ? "Pause"
                    : phase === "paused"
                      ? "Resume"
                      : "Play";
                const heading = `Arrangement ${rowIndex + 1}`;
                return (
                  <section
                    aria-label={heading}
                    className="progressionExplorer__arrangementRow"
                    key={arrangement.id}
                  >
                    <header className="progressionExplorer__arrangementHeader">
                      <h2>{heading}</h2>
                      <div className="progressionExplorer__arrangementActions">
                        <button
                          aria-label={`${action} arrangement ${rowIndex + 1}`}
                          disabled={registeredTuning.status !== "verified"}
                          onClick={() => {
                            if (phase === "playing") pause();
                            else if (phase === "paused") resume();
                            else playArrangement(rowIndex, start);
                          }}
                          type="button"
                        >
                          {action}
                        </button>
                        {phase !== "idle" && (
                          <button
                            aria-label={`Stop arrangement ${rowIndex + 1}`}
                            onClick={stop}
                            type="button"
                          >
                            Stop
                          </button>
                        )}
                      </div>
                    </header>
                    <ol
                      aria-label={`Chord grips for arrangement ${rowIndex + 1}`}
                      className="progressionExplorer__diagrams"
                    >
                      {arrangement.steps.map((step, i) => (
                        <li
                          aria-current={
                            phase === "playing" &&
                            snapshot.activeStepIndex === i
                              ? "step"
                              : undefined
                          }
                          key={step.id}
                        >
                          <ArrangementDiagram
                            variant="minimal"
                            romanNumeral={step.chord.romanNumeral}
                            tuningLabel={tuningLabel}
                            voicing={step.voicing}
                          />
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
            </div>
          )}
        />
      </section>
      <ExplorerImprovisationScales
        fretCount={fretCount}
        progression={progression}
        reduceToPower={style === "reduce-to-power"}
        registeredTuning={registeredTuning}
        tuning={tuning}
      />
    </div>
  );
}
