"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DrsDrumSampler,
  type DrsInstrumentId,
} from "@/features/audio/DrsDrumSampler";
import {
  DRUM_STEP_COUNT,
  getDrumStepAtTime,
  getDrumStepDuration,
  getDrumStepTime,
} from "@/features/audio/drumTransport";
import "./drumMachine.scss";

type DrumRow = { id: DrsInstrumentId; label: string; advanced?: boolean };
type DrumPattern = Record<DrsInstrumentId, number[]>;
type DrumStepHeaderHandle = { setStep: (step: number) => void };
type DrumStepHeaderProps = {
  gridRef: React.RefObject<HTMLDivElement | null>;
  initialStep: number;
};

const DrumStepHeader = forwardRef<DrumStepHeaderHandle, DrumStepHeaderProps>(
  function DrumStepHeader({ gridRef, initialStep }, ref) {
    const stepRefs = useRef<Array<HTMLSpanElement | null>>([]);
    const currentStep = useRef(0);

    useImperativeHandle(ref, () => ({
      setStep(step: number) {
        gridRef.current?.setAttribute("data-current-step", String(step));
        if (step === currentStep.current) return;
        stepRefs.current[currentStep.current]?.classList.remove("is-current");
        stepRefs.current[step]?.classList.add("is-current");
        stepRefs.current[currentStep.current]?.removeAttribute("aria-current");
        stepRefs.current[step]?.setAttribute("aria-current", "step");
        currentStep.current = step;
      },
    }));

    useEffect(() => {
      currentStep.current = initialStep;
      gridRef.current?.setAttribute("data-current-step", String(initialStep));
      stepRefs.current.forEach((element, index) => {
        element?.classList.toggle("is-current", index === initialStep);
        if (index === initialStep)
          element?.setAttribute("aria-current", "step");
        else element?.removeAttribute("aria-current");
      });
    }, [gridRef, initialStep]);

    return (
      <>
        {Array.from({ length: DRUM_STEP_COUNT }, (_, index) => index + 1).map(
          (number) => (
            <span
              className={`drumMachine__stepNumber ${number % 4 === 1 ? "is-beat" : ""} ${number === 1 ? "is-current" : ""}`}
              key={number}
              ref={(element) => {
                stepRefs.current[number - 1] = element;
              }}
            >
              {number}
            </span>
          ),
        )}
      </>
    );
  },
);

const rows: DrumRow[] = [
  { id: "kick", label: "Kick" },
  { id: "snare", label: "Snare" },
  { id: "closedHiHat", label: "Closed hi-hat" },
  { id: "openHiHat", label: "Open hi-hat" },
  { id: "ride", label: "Ride" },
  { id: "crashLeft", label: "Crash" },
  { id: "highTom", label: "High tom" },
  { id: "floorTomHigh", label: "Floor tom high" },
  { id: "floorTomLow", label: "Floor tom low" },
];

const advancedRows: DrumRow[] = [
  { id: "kickContact", label: "Contact kick", advanced: true },
  { id: "pedalHiHat", label: "Pedal hi-hat", advanced: true },
  { id: "rideShank", label: "Ride shank", advanced: true },
  { id: "rideBell", label: "Ride bell", advanced: true },
  { id: "crashRight", label: "Crash right", advanced: true },
];

const allRows = [...rows, ...advancedRows];
const emptyPattern = (): DrumPattern =>
  Object.fromEntries(
    allRows.map(({ id }) => [id, Array(DRUM_STEP_COUNT).fill(0)]),
  ) as DrumPattern;

const makePattern = (
  hits: Partial<Record<DrsInstrumentId, number[]>>,
): DrumPattern => ({
  ...emptyPattern(),
  ...hits,
});

const starterPatterns: Record<string, { bpm: number; pattern: DrumPattern }> = {
  "Basic Rock": {
    bpm: 112,
    pattern: makePattern({
      kick: [100, 0, 0, 0, 96, 0, 0, 0, 100, 0, 0, 0, 96, 0, 0, 0],
      snare: [0, 0, 0, 0, 108, 0, 0, 0, 0, 0, 0, 0, 110, 0, 0, 0],
      closedHiHat: Array.from({ length: 16 }, (_, index) =>
        index % 2 ? 62 : 74,
      ),
    }),
  },
  "Hard Rock": {
    bpm: 132,
    pattern: makePattern({
      kick: [120, 0, 0, 82, 110, 0, 0, 0, 120, 0, 0, 86, 112, 0, 0, 0],
      snare: [0, 0, 0, 0, 118, 0, 0, 0, 0, 0, 0, 0, 120, 0, 0, 0],
      closedHiHat: Array.from({ length: 16 }, (_, index) =>
        index % 4 ? 78 : 104,
      ),
      crashLeft: [112, ...Array(15).fill(0)],
    }),
  },
  Metal: {
    bpm: 168,
    pattern: makePattern({
      kick: Array.from({ length: 16 }, (_, index) =>
        index % 4 === 0 ? 116 : 92,
      ),
      snare: [0, 0, 0, 0, 120, 0, 0, 0, 0, 0, 0, 0, 120, 0, 0, 0],
      closedHiHat: [90, 0, 78, 0, 90, 0, 78, 0, 90, 0, 78, 0, 90, 0, 78, 0],
      crashLeft: [112, ...Array(15).fill(0)],
    }),
  },
  "Double Kick": {
    bpm: 150,
    pattern: makePattern({
      kick: [
        112, 82, 96, 82, 112, 82, 96, 82, 112, 82, 96, 82, 112, 82, 96, 82,
      ],
      snare: [0, 0, 0, 0, 112, 0, 0, 0, 0, 0, 0, 0, 112, 0, 0, 0],
      closedHiHat: Array.from({ length: 16 }, () => 70),
    }),
  },
  "Half-time Breakdown": {
    bpm: 76,
    pattern: makePattern({
      kick: [120, 0, 0, 0, 0, 0, 108, 0, 120, 0, 0, 0, 0, 0, 108, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0, 120, 0, 0, 0, 0, 0, 0, 0],
      closedHiHat: [58, 0, 58, 0, 58, 0, 58, 0, 58, 0, 58, 0, 58, 0, 58, 0],
      crashLeft: [112, ...Array(15).fill(0)],
    }),
  },
  "Punk Rock": {
    bpm: 178,
    pattern: makePattern({
      kick: [112, 0, 0, 0, 112, 0, 0, 0, 112, 0, 0, 0, 112, 0, 0, 0],
      snare: [0, 0, 0, 0, 116, 0, 0, 0, 0, 0, 0, 0, 116, 0, 0, 0],
      closedHiHat: Array.from({ length: 16 }, () => 88),
    }),
  },
  "Empty Pattern": { bpm: 120, pattern: emptyPattern() },
};

const storageKey = "fret-journey-drum-machine-v1";
const DRUM_SCHEDULER_LEAD_SECONDS = 0.06;

export default function DrumMachine() {
  const sampler = useRef<DrsDrumSampler | null>(null);
  const interval = useRef<number | null>(null);
  const visualTimer = useRef<number | null>(null);
  const stepHeaderRef = useRef<DrumStepHeaderHandle | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const visualStep = useRef(0);
  const scheduleOrigin = useRef(0);
  const schedulingStep = useRef(0);
  const audibleStep = useRef(0);
  const stepDurationRef = useRef(60 / 112 / 4);
  const playingRef = useRef(false);
  const startingRef = useRef(false);
  const hydrated = useRef(false);
  const [patternName, setPatternName] = useState("Basic Rock");
  const [pattern, setPattern] = useState<DrumPattern>(
    starterPatterns["Basic Rock"].pattern,
  );
  const [bpm, setBpm] = useState(112);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [advanced, setAdvanced] = useState(false);
  const [master, setMaster] = useState(0.75);
  const [mixer, setMixer] = useState(false);
  const [volumes, setVolumes] = useState<Record<string, number>>(() =>
    Object.fromEntries(allRows.map(({ id }) => [id, 0.8])),
  );
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(allRows.map(({ id }) => [id, false])),
  );

  const patternRef = useRef(pattern);
  const bpmRef = useRef(bpm);
  const volumesRef = useRef(volumes);
  const mutedRef = useRef(muted);
  patternRef.current = pattern;
  bpmRef.current = bpm;
  volumesRef.current = volumes;
  mutedRef.current = muted;

  const visibleRows = useMemo(() => (advanced ? allRows : rows), [advanced]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as {
        bpm?: number;
        pattern?: DrumPattern;
      } | null;
      if (saved?.pattern && typeof saved.bpm === "number") {
        const valid = allRows.every(
          ({ id }) =>
            Array.isArray(saved.pattern?.[id]) &&
            saved.pattern[id].length === DRUM_STEP_COUNT &&
            saved.pattern[id].every(
              (value) =>
                typeof value === "number" && value >= 0 && value <= 127,
            ),
        );
        if (valid) setPattern(saved.pattern);
        setBpm(Math.max(40, Math.min(240, saved.bpm)));
      }
      hydrated.current = true;
    } catch {
      localStorage.removeItem(storageKey);
      hydrated.current = true;
    }
  }, []);

  useEffect(() => {
    if (hydrated.current) {
      localStorage.setItem(storageKey, JSON.stringify({ bpm, pattern }));
    }
  }, [bpm, pattern]);

  useEffect(
    () => () => {
      if (interval.current) window.clearInterval(interval.current);
      if (visualTimer.current) window.clearInterval(visualTimer.current);
      sampler.current?.stopAll();
      void sampler.current?.dispose();
    },
    [],
  );

  const getSampler = async () => {
    if (!sampler.current) sampler.current = new DrsDrumSampler();
    try {
      await sampler.current.initialize();
      sampler.current.setMasterVolume(master);
      await sampler.current.preload(allRows.map(({ id }) => id));
      setError(null);
      return sampler.current;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to initialize drum audio",
      );
      return null;
    }
  };

  const stop = () => {
    if (interval.current) window.clearInterval(interval.current);
    if (visualTimer.current) window.clearInterval(visualTimer.current);
    interval.current = null;
    visualTimer.current = null;
    sampler.current?.stopAll();
    playingRef.current = false;
    startingRef.current = false;
    schedulingStep.current = 0;
    audibleStep.current = 0;
    setPlaying(false);
    stepHeaderRef.current?.setStep(0);
    visualStep.current = 0;
  };

  const pause = () => {
    if (sampler.current && playingRef.current) {
      audibleStep.current = getDrumStepAtTime(
        sampler.current.currentTime,
        scheduleOrigin.current,
        stepDurationRef.current,
      );
    }
    if (interval.current) window.clearInterval(interval.current);
    if (visualTimer.current) window.clearInterval(visualTimer.current);
    interval.current = null;
    visualTimer.current = null;
    sampler.current?.stopAll();
    playingRef.current = false;
    startingRef.current = false;
    setPlaying(false);
    visualStep.current = audibleStep.current;
    stepHeaderRef.current?.setStep(visualStep.current);
  };

  const updateVisualStep = () => {
    const active = sampler.current;
    if (!active) return;
    const nextStep =
      active.currentTime < scheduleOrigin.current
        ? 0
        : getDrumStepAtTime(
            active.currentTime,
            scheduleOrigin.current,
            stepDurationRef.current,
          );
    visualStep.current = nextStep;
    stepHeaderRef.current?.setStep(visualStep.current);
  };

  const schedule = async () => {
    const active = sampler.current;
    if (!active) return;
    const horizon = active.currentTime + 0.12;
    while (
      getDrumStepTime(
        scheduleOrigin.current,
        schedulingStep.current,
        stepDurationRef.current,
      ) < horizon
    ) {
      const index = schedulingStep.current % DRUM_STEP_COUNT;
      const at = getDrumStepTime(
        scheduleOrigin.current,
        schedulingStep.current,
        stepDurationRef.current,
      );
      for (const row of allRows) {
        const value = patternRef.current[row.id]?.[index] ?? 0;
        if (value > 0) {
          if (mutedRef.current[row.id]) continue;
          active.setInstrumentVolume(row.id, volumesRef.current[row.id] ?? 0.8);
          void active.play(row.id, value, "auto", at);
        }
      }
      schedulingStep.current += 1;
    }
  };

  const start = async () => {
    if (playing) return;
    if (startingRef.current) return;
    startingRef.current = true;
    const active = await getSampler();
    if (!active) {
      startingRef.current = false;
      return;
    }
    stepDurationRef.current = getDrumStepDuration(bpmRef.current);
    schedulingStep.current = audibleStep.current;
    scheduleOrigin.current =
      active.currentTime +
      DRUM_SCHEDULER_LEAD_SECONDS -
      audibleStep.current * stepDurationRef.current;
    playingRef.current = true;
    startingRef.current = false;
    setPlaying(true);
    void schedule();
    interval.current = window.setInterval(() => void schedule(), 25);
    updateVisualStep();
    visualTimer.current = window.setInterval(updateVisualStep, 20);
  };

  const changeBpm = (value: number) => {
    setBpm(value);
    bpmRef.current = value;
    if (playingRef.current && sampler.current) {
      audibleStep.current = getDrumStepAtTime(
        sampler.current.currentTime,
        scheduleOrigin.current,
        stepDurationRef.current,
      );
      const nextDuration = getDrumStepDuration(value);
      stepDurationRef.current = nextDuration;
      sampler.current.stopAll();
      schedulingStep.current = audibleStep.current;
      scheduleOrigin.current =
        sampler.current.currentTime +
        DRUM_SCHEDULER_LEAD_SECONDS -
        audibleStep.current * nextDuration;
    }
  };

  const toggleStep = (id: DrsInstrumentId, index: number) => {
    setPattern((current) => ({
      ...current,
      [id]: current[id].map((value, stepIndex) =>
        stepIndex === index ? (value > 0 ? 0 : 88) : value,
      ),
    }));
  };

  const loadPattern = (name: string) => {
    if (
      isModified &&
      !window.confirm("Replace the edited pattern with this preset?")
    )
      return;
    stop();
    setPatternName(name);
    setPattern(starterPatterns[name].pattern);
    setBpm(starterPatterns[name].bpm);
  };

  const isModified =
    JSON.stringify(pattern) !==
    JSON.stringify(starterPatterns[patternName].pattern);
  const cycleVelocity = (id: DrsInstrumentId, index: number) => {
    const levels = [0, 64, 88, 112];
    setPattern((current) => ({
      ...current,
      [id]: current[id].map((value, stepIndex) =>
        stepIndex === index
          ? levels[(levels.indexOf(value) + 1) % levels.length]
          : value,
      ),
    }));
  };

  const audition = async (id: DrsInstrumentId) => {
    const active = await getSampler();
    if (active) void active.play(id, 88);
  };

  return (
    <section
      className={`drumMachine ${expanded ? "is-expanded" : "is-collapsed"}`}
      aria-label="Drum Machine"
    >
      <header className="drumMachine__header">
        <div className="drumMachine__title">
          <span className="drumMachine__dot" />
          <strong>Drum Machine</strong>
          <span>{bpm} BPM</span>
          {isModified && <span className="drumMachine__modified">Edited</span>}
        </div>
        <div className="drumMachine__actions">
          <button
            type="button"
            aria-label={playing ? "Pause drum machine" : "Play drum machine"}
            onClick={() => void (playing ? pause() : start())}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={stop}>
            Stop
          </button>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "Collapse" : "Expand"}
          </button>
        </div>
      </header>
      {expanded && (
        <>
          <div className="drumMachine__toolbar">
            <label>
              Pattern
              <select
                value={patternName}
                onChange={(event) => loadPattern(event.target.value)}
              >
                {Object.keys(starterPatterns).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              BPM <output>{bpm}</output>
              <input
                type="range"
                min="40"
                max="240"
                value={bpm}
                onChange={(event) => changeBpm(Number(event.target.value))}
              />
            </label>
            <label>
              Master
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={master}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setMaster(value);
                  sampler.current?.setMasterVolume(value);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                if (!isModified || window.confirm("Clear the edited pattern?"))
                  setPattern(emptyPattern());
              }}
            >
              Clear
            </button>
            <button type="button" onClick={() => loadPattern(patternName)}>
              Reset
            </button>
            <button
              type="button"
              aria-pressed={mixer}
              onClick={() => setMixer((value) => !value)}
            >
              Mixer
            </button>
          </div>
          {error && (
            <p className="drumMachine__error" role="alert">
              {error}
            </p>
          )}
          <div className="drumMachine__scroll">
            <div
              className="drumMachine__grid"
              ref={(element) => {
                gridRef.current = element;
                element?.setAttribute(
                  "data-current-step",
                  String(visualStep.current),
                );
              }}
              style={{ "--step-count": 16 } as React.CSSProperties}
            >
              <div className="drumMachine__corner">{patternName}</div>
              <DrumStepHeader
                ref={stepHeaderRef}
                gridRef={gridRef}
                initialStep={visualStep.current}
              />
              {visibleRows.map((row) => (
                <div className="drumMachine__row" key={row.id}>
                  <button
                    className="drumMachine__label"
                    type="button"
                    onClick={() => void audition(row.id)}
                  >
                    {row.label}
                  </button>
                  <button
                    className={`drumMachine__mute ${muted[row.id] ? "is-muted" : ""}`}
                    type="button"
                    aria-label={`${muted[row.id] ? "Unmute" : "Mute"} ${row.label}`}
                    aria-pressed={muted[row.id]}
                    onClick={() =>
                      setMuted((current) => ({
                        ...current,
                        [row.id]: !current[row.id],
                      }))
                    }
                  >
                    M
                  </button>
                  {pattern[row.id].map((value, index) => (
                    <button
                      type="button"
                      key={`${row.id}-step-${index}`}
                      className={`${value > 0 ? "is-active" : ""} ${index % 4 === 0 ? "is-beat-start" : ""} drumMachine__cell drumMachine__cell--${index}`}
                      aria-label={`${row.label}, step ${index + 1}, ${value > 0 ? "on" : "off"}`}
                      title={
                        value > 0
                          ? `Velocity ${value}. Right-click to change velocity.`
                          : "Off. Click to enable."
                      }
                      aria-pressed={value > 0}
                      onClick={() => toggleStep(row.id, index)}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        cycleVelocity(row.id, index);
                      }}
                    >
                      {value > 0 ? (
                        <span
                          className="drumMachine__velocity"
                          style={
                            {
                              "--velocity": `${Math.max(18, value / 1.27)}%`,
                            } as React.CSSProperties
                          }
                        />
                      ) : null}
                    </button>
                  ))}
                  {mixer && (
                    <label className="drumMachine__rowVolume">
                      <span className="srOnly">{row.label} volume</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volumes[row.id]}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          setVolumes((current) => ({
                            ...current,
                            [row.id]: value,
                          }));
                          sampler.current?.setInstrumentVolume(row.id, value);
                        }}
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>
          <button
            className="drumMachine__advanced"
            type="button"
            aria-expanded={advanced}
            onClick={() => setAdvanced((value) => !value)}
          >
            {advanced ? "Hide" : "Show"} advanced instruments
          </button>
        </>
      )}
    </section>
  );
}
