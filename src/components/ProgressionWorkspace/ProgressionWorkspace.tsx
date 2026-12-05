"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ChordDiagram from "@/components/ChordDiagram/ChordDiagram";
import FretboardNeck, {
  type ChordVisualization,
} from "@/components/Fretboard/FretboardNeck";
import FretCountSelector from "@/components/FretCountSelector/FretCountSelector";
import ProgressionContext from "@/components/ProgressionContext/ProgressionContext";
import ProgressionPlayback from "@/components/ProgressionPlayback/ProgressionPlayback";
import { buildImprovisationGuidance } from "@/features/improvisation";
import {
  analyzeProgressionContext,
  buildPitchClassContextMap,
} from "@/features/musical-context";
import {
  buildProgressionAudioPlan,
  getSelectedProgressionVoicings,
  type ProgressionPlaybackSnapshot,
} from "@/features/progression-audio";
import {
  getResolvedChordToneIntervalLabel,
  type ProgressionTemplate,
  parseProgressionDetailMode,
  type ResolvedChord,
  resolveProgression,
} from "@/features/progressions";
import { useProgressionUrlContext } from "@/features/progressions/useProgressionUrlContext";
import {
  generateVoiceLeadingPathways,
  type VoiceLeadingTarget,
} from "@/features/voice-leading";
import {
  buildResolvedChordVoicingRequest,
  generateChordVoicings,
  getEffectiveVoicingMaximumFret,
  getVoicingFrettedPositions,
  getVoicingGuitarConfigurationKey,
  getVoicingLocation,
  getVoicingPositionLabel,
  groupVoicingsByNeckRegion,
  type PlayableVoicing,
  reconcileProgressionVoicingSignatures,
} from "@/features/voicings";
import { formatNoteName, getTuningLabel } from "@/helpers/fretboardHelpers";
import { theoryScaleDefinitions } from "@/helpers/musicTheory";
import type {
  GuitarStringCount,
  PitchClass,
  RegisteredTuningState,
} from "@/helpers/typesHelpers";
import { setActiveProgressionChord } from "@/lib/redux/slices/fretboardSlice";
import {
  reconcileSelectedVoicingSignatures,
  resetProgressionDetail,
  setProgressionActiveStep,
  setProgressionVisualizationMode,
  setSelectedVoicingSignature,
  setVoiceLeadingPolicy,
} from "@/lib/redux/slices/progressionLabSlice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/store";
import "./progressionWorkspace.scss";
import ChordTransitionSummary from "./ChordTransitionSummary";
import ImprovisationWorkspace from "./ImprovisationWorkspace";
import VoiceLeadingPathways from "./VoiceLeadingPathways";

type ProgressionWorkspaceProps = { progression: ProgressionTemplate };
type VoicingSet = [PlayableVoicing, ...PlayableVoicing[]];

const harmonicScopeLabels: Record<ResolvedChord["harmonicScope"], string> = {
  blues: "Blues harmony",
  modal: "Modal harmony",
  borrowed: "Borrowed",
  chromatic: "Chromatic",
  diatonic: "Diatonic",
  "modal-interchange": "Modal interchange",
  "secondary-dominant": "Secondary dominant",
};

const getVoicings = (
  chord: ResolvedChord,
  registeredTuning: RegisteredTuningState,
  stringCount: GuitarStringCount,
  tuning: readonly PitchClass[],
  fretCount: number,
): VoicingSet => {
  const voicings = generateChordVoicings(
    buildResolvedChordVoicingRequest(chord, {
      fretCount,
      registeredTuning,
      stringCount,
      tuning,
    }),
  );

  if (voicings.length === 0) {
    throw new Error(
      `Dynamic voicing coverage invariant failed for ${chord.name} on ${stringCount} strings`,
    );
  }

  return voicings as VoicingSet;
};

const getChordVisualization = (chord: ResolvedChord): ChordVisualization => ({
  tones: chord.tones.map((tone) => ({
    intervalName: getResolvedChordToneIntervalLabel(tone),
    pitchClass: tone.pitchClass,
    role: tone.role,
  })),
});

const getCompatibleScaleLabel = (progression: ProgressionTemplate): string =>
  progression.compatibleScales
    .map((scale) => theoryScaleDefinitions[scale].label)
    .join(" or ");

const getSpokenDegree = (degreeLabel: string): string =>
  degreeLabel.startsWith("b") ? `flat ${degreeLabel.slice(1)}` : degreeLabel;

export default function ProgressionWorkspace({
  progression,
}: ProgressionWorkspaceProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isUrlContextReady = useProgressionUrlContext();
  const {
    currentKey,
    currentScale,
    fretCount,
    registeredTuning,
    stringCount,
    tuning,
  } = useAppSelector((state) => state.fretboard);
  const {
    activeStepIndex,
    selectedVoicingSignaturesByStepId,
    voiceLeadingPolicy,
    visualizationMode,
  } = useAppSelector((state) => state.progressionLab);
  const [playbackSnapshot, setPlaybackSnapshot] =
    useState<ProgressionPlaybackSnapshot | null>(null);
  const followPlaybackStep = useCallback(
    (index: number) => dispatch(setProgressionActiveStep(index)),
    [dispatch],
  );

  useEffect(() => {
    dispatch(resetProgressionDetail());
  }, [dispatch]);

  const resolved = useMemo(
    () => resolveProgression(progression, { currentKey, currentScale }),
    [currentKey, currentScale, progression],
  );
  const safeActiveStepIndex = Math.min(
    activeStepIndex,
    resolved.steps.length - 1,
  );
  const activeStep = resolved.steps[safeActiveStepIndex];
  const voicingsByStep = useMemo(
    () =>
      resolved.steps.map(({ chord }) =>
        getVoicings(chord, registeredTuning, stringCount, tuning, fretCount),
      ),
    [fretCount, registeredTuning, resolved.steps, stringCount, tuning],
  );
  const selectedVoicings = useMemo(
    () =>
      getSelectedProgressionVoicings(
        resolved,
        voicingsByStep,
        selectedVoicingSignaturesByStepId,
      ),
    [resolved, selectedVoicingSignaturesByStepId, voicingsByStep],
  );
  useEffect(() => {
    const next = reconcileProgressionVoicingSignatures(
      selectedVoicings,
      selectedVoicingSignaturesByStepId,
    );
    if (next !== selectedVoicingSignaturesByStepId) {
      dispatch(reconcileSelectedVoicingSignatures(next));
    }
  }, [dispatch, selectedVoicings, selectedVoicingSignaturesByStepId]);
  const guitarConfigurationKey = getVoicingGuitarConfigurationKey({
    fretCount,
    registeredTuning,
    stringCount,
    tuning,
  });
  const progressionAudioPlan = useMemo(
    () => buildProgressionAudioPlan(selectedVoicings),
    [selectedVoicings],
  );
  const activeVoicings = voicingsByStep[safeActiveStepIndex];
  const selectedVoicing = selectedVoicings[safeActiveStepIndex].voicing;
  const selectedLocation = getVoicingLocation(selectedVoicing);
  const locationGroups = useMemo(
    () => groupVoicingsByNeckRegion(activeVoicings),
    [activeVoicings],
  );
  const activeGroup =
    locationGroups.find(({ id }) => id === selectedLocation.region.id) ??
    locationGroups.find(({ locations }) => locations.length > 0);
  const activeLocations = activeGroup?.locations ?? [selectedLocation];
  const activeVoicingIndex = Math.max(
    0,
    activeLocations.findIndex(
      ({ signature }) => signature === selectedVoicing.signature,
    ),
  );
  const selectedVoicingPositions = useMemo(
    () => getVoicingFrettedPositions(selectedVoicing),
    [selectedVoicing],
  );
  const chordVisualization = useMemo(
    () => getChordVisualization(activeStep.chord),
    [activeStep.chord],
  );
  const pitchClassContexts = useMemo(
    () =>
      buildPitchClassContextMap({ currentKey, currentScale }, activeStep.chord),
    [activeStep.chord, currentKey, currentScale],
  );
  const progressionContext = useMemo(
    () => analyzeProgressionContext(resolved),
    [resolved],
  );
  const activeStepContext = progressionContext.steps[safeActiveStepIndex];
  const improvisationGuidance = useMemo(
    () => buildImprovisationGuidance(resolved, safeActiveStepIndex),
    [resolved, safeActiveStepIndex],
  );
  const voiceLeadingResult = useMemo(
    () =>
      generateVoiceLeadingPathways({
        fretCount,
        registeredTuning,
        steps: resolved.steps,
        stringCount,
      }),
    [fretCount, registeredTuning, resolved.steps, stringCount],
  );
  const activePathway = voiceLeadingResult.available
    ? voiceLeadingResult.pathways[voiceLeadingPolicy]
    : undefined;
  const activeMelodicTarget: VoiceLeadingTarget | undefined =
    activePathway?.available
      ? activePathway.targets[safeActiveStepIndex]
      : undefined;
  const exactPositions = useMemo(() => {
    if (visualizationMode !== "melodic-target") {
      return selectedVoicingPositions;
    }

    if (!activeMelodicTarget || activeMelodicTarget.fret === 0) {
      return new Set<string>();
    }

    return new Set([
      `${activeMelodicTarget.stringIndex}-${activeMelodicTarget.fret}`,
    ]);
  }, [activeMelodicTarget, selectedVoicingPositions, visualizationMode]);
  const highlightedOpenStringIndexes = useMemo(
    () =>
      visualizationMode === "melodic-target" && activeMelodicTarget?.fret === 0
        ? new Set([activeMelodicTarget.stringIndex])
        : undefined,
    [activeMelodicTarget, visualizationMode],
  );
  const harmonicContextSummary = useMemo(
    () =>
      activeStep.chord.tones
        .map((tone) => {
          const context = pitchClassContexts.get(tone.pitchClass);
          const scaleRelationship = context?.scale.tone
            ? `scale degree ${getSpokenDegree(context.scale.tone.degreeLabel)}`
            : "outside the selected scale";
          const chordInterval = getResolvedChordToneIntervalLabel(tone);
          const chordRelationship =
            tone.role === "root"
              ? `the root of ${activeStep.chord.name}`
              : `chord interval ${chordInterval} in ${activeStep.chord.name}`;

          return `${formatNoteName(tone.name)} is ${scaleRelationship} and ${chordRelationship}.`;
        })
        .join(" "),
    [activeStep.chord, pitchClassContexts],
  );
  const tuningLabel = getTuningLabel(stringCount, registeredTuning);
  const detailMode = parseProgressionDetailMode(searchParams);

  if (!isUrlContextReady) {
    return (
      <div aria-live="polite" className="progressionWorkspace__loading">
        Resolving progression context…
      </div>
    );
  }

  const selectStep = (index: number) => {
    dispatch(setProgressionActiveStep(index));
  };

  const selectVoicing = (signature: string) => {
    dispatch(setSelectedVoicingSignature({ signature, stepId: activeStep.id }));
    dispatch(setProgressionVisualizationMode("selected-voicing"));
  };

  const setDetailMode = (mode: "improv" | "standard") => {
    const nextSearchParams = new URLSearchParams(searchParams.toString());

    if (mode === "improv") {
      nextSearchParams.set("mode", "improv");
    } else {
      nextSearchParams.delete("mode");
    }

    router.push(`${pathname}?${nextSearchParams.toString()}`, {
      scroll: false,
    });
  };

  const openOnFretboard = () => {
    dispatch(
      setActiveProgressionChord({
        progressionSlug: progression.slug,
        stepId: activeStep.id,
      }),
    );
    router.push("/");
  };

  if (detailMode === "improv") {
    return (
      <ImprovisationWorkspace
        currentKey={currentKey}
        currentScale={currentScale}
        fretCount={fretCount}
        guidance={improvisationGuidance}
        onExit={() => setDetailMode("standard")}
        onSelectStep={selectStep}
        progression={resolved}
        tuning={tuning}
      />
    );
  }

  return (
    <section className="progressionWorkspace">
      <header className="progressionWorkspace__hero">
        <div className="progressionWorkspace__identity">
          <Link className="progressionWorkspace__backLink" href="/progressions">
            <span aria-hidden="true">←</span> Progressions
          </Link>
          <span className="progressionWorkspace__eyebrow">
            {progression.category.replaceAll("-", " ")} · {progression.form}
          </span>
          <h1>{progression.title}</h1>
          <p className="progressionWorkspace__formula">{resolved.formula}</p>
          <p className="progressionWorkspace__chordNames">
            {resolved.chordNames.join(" – ")}
          </p>
        </div>
        <div className="progressionWorkspace__heroAside">
          <button
            className="progressionWorkspace__improvEntry"
            onClick={() => setDetailMode("improv")}
            type="button"
          >
            Practice improvising
          </button>
          <ProgressionContext compact />
          <p className="progressionWorkspace__why">
            <strong>Why it works</strong>
            {progression.explanation}
          </p>
        </div>
      </header>

      {!resolved.compatible && (
        <div
          aria-live="polite"
          className="progressionWorkspace__compatibilityNotice"
        >
          <strong>Outside this progression’s reviewed scale context.</strong>
          <span>
            The formula remains unchanged in {formatNoteName(currentKey)}. Its
            reviewed context is {getCompatibleScaleLabel(progression)}.
          </span>
        </div>
      )}

      <ProgressionPlayback
        guitarConfigurationKey={guitarConfigurationKey}
        onActiveStepChange={followPlaybackStep}
        onSnapshotChange={setPlaybackSnapshot}
        plan={progressionAudioPlan}
      />

      <fieldset
        aria-label="Progression chord timeline"
        className="progressionWorkspace__timeline"
      >
        {resolved.steps.map((step, index) => {
          const isActive = index === safeActiveStepIndex;
          const isPlaybackActive =
            playbackSnapshot?.phase !== "idle" &&
            playbackSnapshot?.activeStepIndex === index;

          return (
            <button
              aria-controls="active-progression-chord"
              aria-label={`Select step ${index + 1}: ${step.chord.romanNumeral}, ${step.chord.name}, ${step.durationBeats} beats`}
              aria-pressed={isActive}
              className={`progressionWorkspace__timelineStep${isPlaybackActive ? " is-playback-active" : ""}`}
              key={step.id}
              onClick={() => selectStep(index)}
              style={{ flexGrow: step.durationBeats }}
              type="button"
            >
              <span>{step.chord.romanNumeral}</span>
              <strong>{step.chord.name}</strong>
              <small>
                {isActive ? "Active" : `${step.durationBeats} beats`}
              </small>
            </button>
          );
        })}
      </fieldset>

      <section
        className="progressionWorkspace__main"
        id="active-progression-chord"
      >
        <div className="progressionWorkspace__neckWorkspace">
          <div className="progressionWorkspace__activeHeader">
            <div aria-atomic="true" aria-live="polite">
              <span className="progressionWorkspace__sectionEyebrow">
                {activeStep.chord.romanNumeral}
                {activeStep.chord.harmonicScope !== "diatonic" &&
                  ` · ${harmonicScopeLabels[activeStep.chord.harmonicScope]}`}
              </span>
              <h2>{activeStep.chord.name}</h2>
              <p>
                {activeStep.chord.tones
                  .map(({ name }) => formatNoteName(name))
                  .join(" · ")}
              </p>
              <div
                aria-hidden="true"
                className="progressionWorkspace__harmonicSummary"
              >
                {activeStep.chord.tones.map((tone) => {
                  const context = pitchClassContexts.get(tone.pitchClass);
                  const chordInterval = getResolvedChordToneIntervalLabel(tone);

                  return (
                    <span
                      className="progressionWorkspace__harmonicSummaryItem"
                      key={`${tone.pitchClass}-${tone.role}`}
                    >
                      <strong>{formatNoteName(tone.name)}</strong>
                      <span className="progressionWorkspace__harmonicSummaryRoles">
                        <span>
                          {context?.scale.tone
                            ? `scale ${context.scale.tone.degreeLabel}`
                            : "outside scale"}
                        </span>
                        <span>chord {chordInterval}</span>
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="progressionWorkspace__neckActions">
              <fieldset>
                <legend>Fretboard view</legend>
                <button
                  aria-pressed={visualizationMode === "selected-voicing"}
                  onClick={() =>
                    dispatch(
                      setProgressionVisualizationMode("selected-voicing"),
                    )
                  }
                  type="button"
                >
                  Selected voicing
                </button>
                <button
                  aria-pressed={visualizationMode === "all-chord-tones"}
                  onClick={() =>
                    dispatch(setProgressionVisualizationMode("all-chord-tones"))
                  }
                  type="button"
                >
                  Harmonic Context
                </button>
                <button
                  aria-pressed={visualizationMode === "melodic-target"}
                  disabled={!activeMelodicTarget}
                  onClick={() =>
                    dispatch(setProgressionVisualizationMode("melodic-target"))
                  }
                  type="button"
                >
                  Melodic target
                </button>
              </fieldset>
              <FretCountSelector />
              <button onClick={openOnFretboard} type="button">
                Open on Fretboard
              </button>
            </div>
          </div>
          <FretboardNeck
            accessibleLabel={
              visualizationMode === "all-chord-tones"
                ? `${activeStep.chord.name} harmonic-context fretboard`
                : `${activeStep.chord.name} progression fretboard`
            }
            accessibleSummary={
              visualizationMode === "all-chord-tones"
                ? harmonicContextSummary
                : undefined
            }
            chord={chordVisualization}
            currentKey={currentKey}
            currentScale={currentScale}
            displayMode="chord-tones"
            exactPositions={exactPositions}
            fretCount={fretCount}
            highlightedOpenStringIndexes={highlightedOpenStringIndexes}
            pitchClassContexts={pitchClassContexts}
            tuning={tuning}
            visualizationMode={visualizationMode}
          />
        </div>

        <aside className="progressionWorkspace__voicingPanel">
          <div>
            <span className="progressionWorkspace__sectionEyebrow">
              Chord shape
            </span>
            <h2>{activeStep.chord.name}</h2>
            <p>
              {activeStep.chord.romanNumeral} · chord {safeActiveStepIndex + 1}{" "}
              / {resolved.steps.length}
            </p>
          </div>

          <fieldset className="progressionWorkspace__regions">
            <legend>Voicing neck location</legend>
            {locationGroups.map((group) => (
              <button
                aria-label={`${group.label}, ${group.locations.length} grips`}
                aria-pressed={group.id === activeGroup?.id}
                disabled={group.locations.length === 0}
                key={group.id}
                onClick={() =>
                  group.locations[0] &&
                  selectVoicing(group.locations[0].signature)
                }
                type="button"
              >
                {group.label}
              </button>
            ))}
          </fieldset>

          <ChordDiagram
            size="compact"
            tuningLabel={tuningLabel}
            voicing={selectedVoicing}
          />

          <div className="progressionWorkspace__voicingNavigation">
            <button
              aria-label="Previous generated voicing"
              disabled={activeVoicingIndex === 0}
              onClick={() =>
                selectVoicing(activeLocations[activeVoicingIndex - 1].signature)
              }
              type="button"
            >
              ‹
            </button>
            <span aria-live="polite">
              {activeVoicingIndex + 1} / {activeLocations.length}
            </span>
            <button
              aria-label="Next generated voicing"
              disabled={activeVoicingIndex === activeLocations.length - 1}
              onClick={() =>
                selectVoicing(activeLocations[activeVoicingIndex + 1].signature)
              }
              type="button"
            >
              ›
            </button>
          </div>

          <dl className="progressionWorkspace__voicingFacts">
            <div>
              <dt>Position</dt>
              <dd>{getVoicingPositionLabel(selectedVoicing)}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{selectedLocation.label}</dd>
            </div>
            <div>
              <dt>Difficulty</dt>
              <dd>{selectedVoicing.difficulty.label}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <VoiceLeadingPathways
        activeStepIndex={safeActiveStepIndex}
        onPolicyChange={(policy) => dispatch(setVoiceLeadingPolicy(policy))}
        onTargetSelect={selectStep}
        policy={voiceLeadingPolicy}
        result={voiceLeadingResult}
      />

      <ChordTransitionSummary analysis={activeStepContext} />

      <section
        aria-labelledby="progression-shapes-heading"
        className="progressionWorkspace__shapes"
      >
        <div className="progressionWorkspace__shapesHeader">
          <span className="progressionWorkspace__sectionEyebrow">
            Physical path
          </span>
          <h2 id="progression-shapes-heading">Progression shapes</h2>
          <p>
            Grip search: open strings–fret{" "}
            {getEffectiveVoicingMaximumFret(fretCount)} of {fretCount} frets.
          </p>
        </div>
        <div className="progressionWorkspace__shapeStrip">
          {resolved.steps.map((step, index) => {
            const voicing = selectedVoicings[index].voicing;
            const location = getVoicingLocation(voicing);

            return (
              <button
                aria-label={`Select ${step.chord.name}, step ${index + 1}, ${location.label}`}
                aria-pressed={index === safeActiveStepIndex}
                className="progressionWorkspace__shapePreview"
                key={step.id}
                onClick={() => selectStep(index)}
                type="button"
              >
                <span>
                  <strong>{step.chord.name}</strong>
                  <small>{step.chord.romanNumeral}</small>
                </span>
                <ChordDiagram
                  size="compact"
                  tuningLabel={tuningLabel}
                  voicing={voicing}
                />
                <small>{location.label}</small>
              </button>
            );
          })}
        </div>
      </section>
    </section>
  );
}
