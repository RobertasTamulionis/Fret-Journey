"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Select from "@/components/ui/Select/Select";
import { guitarPresets } from "@/features/audio/guitarPresets";
import { MultisampleInstrument } from "@/features/audio/MultisampleInstrument";
import {
  getRhythmPatterns,
  type RhythmDifficulty,
  type RhythmPattern,
} from "@/features/practice/rhythmFlow";
import RhythmNotation from "./RhythmNotation";
import "./rhythmFlow.scss";

type Transport = {
  context: AudioContext;
  patternStart: number;
  offset: number;
  sources: OscillatorNode[];
};
type RhythmSound = "muted-guitar" | "woodblock" | "drum-kit";
type MeasureInstance = {
  id: string;
  absoluteIndex: number;
  pattern: RhythmPattern;
  repeatIndex: number;
  startBeat: number;
  durationBeats: number;
};
const tone = (
  context: AudioContext,
  time: number,
  frequency: number,
  volume: number,
) => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = frequency < 300 ? "triangle" : "square";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(time);
  oscillator.stop(time + 0.08);
  return oscillator;
};
const shuffleCycle = (patterns: RhythmPattern[], previousId?: string) => {
  const result = [...patterns];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result[0].id === previousId)
    [result[0], result[1]] = [result[1], result[0]];
  return result;
};

const createMeasureInstances = (
  patterns: RhythmPattern[],
  bars: number,
  startIndex: number,
  count: number,
): MeasureInstance[] =>
  Array.from({ length: count }, (_, offset) => {
    const absoluteIndex = startIndex + offset;
    const pattern =
      patterns[Math.floor(absoluteIndex / bars) % patterns.length];
    return {
      id: `measure-${absoluteIndex}-${pattern.id}`,
      absoluteIndex,
      pattern,
      repeatIndex: absoluteIndex % bars,
      startBeat: absoluteIndex * pattern.beatsPerMeasure,
      durationBeats: pattern.beatsPerMeasure,
    };
  });

export default function RhythmFlow() {
  const [difficulty, setDifficulty] = useState<RhythmDifficulty>("beginner");
  const [bpm, setBpm] = useState(80);
  const [bars, setBars] = useState(1);
  const [shuffled, setShuffled] = useState(false);
  const [endless, setEndless] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [demoMuted, setDemoMuted] = useState(false);
  const [rhythmSound, setRhythmSound] = useState<RhythmSound>("muted-guitar");
  const [rhythmVolume, setRhythmVolume] = useState(75);
  const [position, setPosition] = useState(0);
  const patterns = useMemo(() => getRhythmPatterns(difficulty), [difficulty]);
  const [sequence, setSequence] = useState(patterns);
  const [measureSequence, setMeasureSequence] = useState<MeasureInstance[]>([]);
  const [sheetStart, setSheetStart] = useState(0);
  const [cursor, setCursor] = useState(0);
  const cursorRef = useRef(0);
  const absolutePatternStartRef = useRef(0);
  const sequenceRef = useRef(sequence);
  const transportRef = useRef<Transport | null>(null);
  const guitarRef = useRef<MultisampleInstrument | null>(null);
  const rafRef = useRef<number | null>(null);
  const current = sequence[cursor] ?? patterns[0];
  const next = sequence[cursor + 1] ?? (endless ? sequence[0] : patterns[0]);
  const lengthBeats = current.beatsPerMeasure * bars;
  const seconds = (lengthBeats * 60) / bpm;
  const activeMeasureInPattern = Math.min(
    bars - 1,
    Math.floor(position * bars),
  );
  const activeAbsoluteMeasure =
    absolutePatternStartRef.current + activeMeasureInPattern;
  useEffect(() => {
    const nextPage = Math.floor(activeAbsoluteMeasure / 8) * 8;
    setSheetStart((currentStart) => Math.max(currentStart, nextPage));
    if (activeAbsoluteMeasure + 16 >= measureSequence.length) {
      setMeasureSequence((currentMeasures) => [
        ...currentMeasures,
        ...createMeasureInstances(sequence, bars, currentMeasures.length, 16),
      ]);
    }
  }, [activeAbsoluteMeasure, bars, measureSequence.length, sequence]);
  const sheetMeasures = useMemo(
    () =>
      measureSequence.slice(sheetStart, sheetStart + 8).map((measure) => {
        const isActive = measure.absoluteIndex === activeAbsoluteMeasure;
        return {
          id: measure.id,
          measureNumber: measure.absoluteIndex + 1,
          pattern: measure.pattern,
          isActive,
          position: isActive ? (position * bars) % 1 : 0,
        };
      }),
    [activeAbsoluteMeasure, bars, measureSequence, position, sheetStart],
  );
  const makeSequence = useCallback(
    (previousId?: string, resetMeasures = true) => {
      const value = shuffled ? shuffleCycle(patterns, previousId) : patterns;
      setSequence(value);
      if (resetMeasures) {
        setMeasureSequence(createMeasureInstances(value, bars, 0, 16));
        setSheetStart(0);
      } else {
        setMeasureSequence((currentMeasures) => [
          ...currentMeasures,
          ...createMeasureInstances(value, bars, currentMeasures.length, 16),
        ]);
      }
      return value;
    },
    [bars, patterns, shuffled],
  );
  useEffect(() => {
    setCursor(0);
    cursorRef.current = 0;
    absolutePatternStartRef.current = 0;
    makeSequence();
  }, [makeSequence]);
  useEffect(() => {
    sequenceRef.current = sequence;
  }, [sequence]);
  useEffect(() => {
    if (!rhythmSound) return;
    guitarRef.current?.stopAll();
  }, [rhythmSound]);
  const cancelAnimation = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };
  const schedule = useCallback(
    (transport: Transport, pattern: RhythmPattern) => {
      const beatSeconds = 60 / bpm;
      if (!demoMuted)
        pattern.events
          .filter((event) => event.kind === "hit")
          .forEach((event, index) => {
            const startTime = transport.patternStart + event.beat * beatSeconds;
            const velocity =
              (event.accent ? 0.95 : index % 2 === 0 ? 0.72 : 0.62) *
              (rhythmVolume / 100);
            if (rhythmSound === "muted-guitar") {
              guitarRef.current?.schedule(
                {
                  duration: Math.max(0.08, event.duration * beatSeconds),
                  id: `${pattern.id}-${event.beat}`,
                  notes: [
                    { articulation: "palm-mute-medium", midi: 40, velocity },
                  ],
                  startTime,
                },
                transport.context.destination,
              );
            } else {
              transport.sources.push(
                tone(
                  transport.context,
                  startTime,
                  rhythmSound === "woodblock"
                    ? event.accent
                      ? 1250
                      : 900
                    : index % 2 === 0
                      ? 110
                      : 190,
                  rhythmSound === "woodblock"
                    ? velocity * 0.55
                    : velocity * 0.7,
                ),
              );
            }
          });
    },
    [bpm, demoMuted, rhythmSound, rhythmVolume],
  );
  // This callback is the visual sampler, but all transition decisions come from refs
  // so React renders cannot pin the scheduler to an old pattern index.
  const run = useCallback(() => {
    const transport = transportRef.current;
    if (!transport) return;
    const activeSequence = sequenceRef.current;
    const activeCursor = cursorRef.current;
    const activePattern = activeSequence[activeCursor] ?? patterns[0];
    const activeSeconds = (activePattern.beatsPerMeasure * bars * 60) / bpm;
    const elapsed = transport.context.currentTime - transport.patternStart;
    setPosition(Math.min(1, elapsed / activeSeconds));
    if (elapsed >= activeSeconds) {
      const nextCursor = activeCursor + 1;
      if (!endless && nextCursor >= activeSequence.length) {
        setPlaying(false);
        return;
      }
      const nextSequence =
        nextCursor >= activeSequence.length
          ? makeSequence(activePattern.id, false)
          : activeSequence;
      const nextIndex = nextCursor >= nextSequence.length ? 0 : nextCursor;
      cursorRef.current = nextIndex;
      absolutePatternStartRef.current += bars;
      setCursor(nextIndex);
      transport.patternStart += activeSeconds;
      schedule(transport, nextSequence[nextIndex]);
      setPosition(0);
    }
    rafRef.current = requestAnimationFrame(run);
  }, [bars, bpm, endless, makeSequence, patterns, schedule]);
  const start = async () => {
    const prior = transportRef.current;
    const context = prior?.context ?? new AudioContext();
    if (context.state === "suspended") await context.resume();
    if (!guitarRef.current) {
      guitarRef.current = new MultisampleInstrument(
        context,
        guitarPresets["clean-electric"],
      );
      await guitarRef.current.load();
    }
    prior?.sources.forEach((source) => {
      try {
        source.stop();
      } catch {}
    });
    const countIn = context.currentTime + 0.08;
    if (!prior?.offset)
      for (let beat = 0; beat < 2; beat += 1)
        tone(
          context,
          countIn + (beat * 60) / bpm,
          beat === 0 ? 880 : 660,
          0.12,
        );
    const offset = prior?.offset ?? 0;
    const transport: Transport = {
      context,
      patternStart: countIn + (2 * 60) / bpm - offset,
      offset: 0,
      sources: [],
    };
    transportRef.current = transport;
    cursorRef.current = cursor;
    schedule(transport, current);
    setPlaying(true);
    cancelAnimation();
    rafRef.current = requestAnimationFrame(run);
  };
  const pause = () => {
    const transport = transportRef.current;
    if (!transport) return;
    transport.offset = Math.max(
      0,
      transport.context.currentTime - transport.patternStart,
    );
    transport.sources.forEach((source) => {
      try {
        source.stop();
      } catch {}
    });
    guitarRef.current?.stopAll(transport.context.currentTime);
    transport.sources = [];
    cancelAnimation();
    setPosition(Math.min(1, transport.offset / seconds));
    setPlaying(false);
  };
  const restart = () => {
    cancelAnimation();
    transportRef.current?.sources.forEach((source) => {
      try {
        source.stop();
      } catch {}
    });
    guitarRef.current?.stopAll();
    transportRef.current = null;
    setPlaying(false);
    setCursor(0);
    cursorRef.current = 0;
    absolutePatternStartRef.current = 0;
    setSheetStart(0);
    setPosition(0);
  };
  return (
    <main className="rhythmFlow">
      <header className="rhythmFlow__header">
        <div>
          <Link className="practiceBackLink" href="/practice">
            ← Practice Library
          </Link>
          <span>Rhythm training</span>
          <h1>Rhythm Flow</h1>
          <p>
            Stay with the pulse while the groove evolves. Each pattern changes
            on a clean musical boundary.
          </p>
        </div>
        <div className="rhythmFlow__actions">
          <button
            aria-label={
              playing ? "Pause rhythm flow" : "Start or resume rhythm flow"
            }
            className="rhythmFlow__primaryButton"
            onClick={playing ? pause : start}
            type="button"
          >
            <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
            {playing
              ? "Pause"
              : transportRef.current?.offset
                ? "Resume"
                : "Start flow"}
          </button>
          <button
            aria-label="Restart rhythm flow"
            className="rhythmFlow__secondaryButton"
            onClick={restart}
            type="button"
          >
            <span aria-hidden="true">↻</span>
            Restart
          </button>
        </div>
      </header>
      <section className="rhythmFlow__controls">
        <Select
          label="Difficulty"
          value={difficulty}
          onChange={setDifficulty}
          options={[
            { value: "beginner", label: "Beginner · Feel the Beat" },
            { value: "advanced", label: "Advanced · Control the Groove" },
            { value: "pro", label: "Pro · Master the Pulse" },
          ]}
        />
        <label>
          BPM
          <input
            type="number"
            min="30"
            max="240"
            value={bpm}
            onChange={(event) =>
              setBpm(Math.max(30, Math.min(240, Number(event.target.value))))
            }
          />
        </label>
        <Select
          label="Pattern length"
          value={String(bars)}
          onChange={(value) => setBars(Number(value))}
          options={[
            { value: "1", label: "1 bar" },
            { value: "2", label: "2 bars" },
            { value: "4", label: "4 bars" },
          ]}
        />
        <label className="rhythmFlow__toggle">
          <input
            type="checkbox"
            checked={shuffled}
            onChange={(event) => setShuffled(event.target.checked)}
          />{" "}
          Shuffled sequence
        </label>
        <label className="rhythmFlow__toggle">
          <input
            type="checkbox"
            checked={endless}
            onChange={(event) => setEndless(event.target.checked)}
          />{" "}
          Endless mode
        </label>
      </section>
      <section className="rhythmFlow__stage">
        <div className="rhythmFlow__meta">
          <div>
            <small>NOW PLAYING</small>
            <h2>{current.title}</h2>
            <p>{current.description}</p>
          </div>
          <div>
            <small>NEXT</small>
            <strong>{next.title}</strong>
          </div>
        </div>
        <section
          aria-label="Upcoming rhythm measures"
          className="rhythmFlow__sheet"
        >
          {sheetMeasures.map((measure) => (
            <article
              className={`rhythmFlow__measure ${measure.isActive ? "is-active" : ""}`}
              key={`measure-slot-${measure.measureNumber}`}
            >
              <header>
                <span>Measure {measure.measureNumber}</span>
                <small>{measure.pattern.title}</small>
              </header>
              <RhythmNotation
                bars={1}
                bpm={bpm}
                isActive={measure.isActive}
                pattern={measure.pattern}
                position={measure.position}
              />
            </article>
          ))}
        </section>
        <div className="rhythmFlow__audio">
          <label>
            <input
              type="checkbox"
              checked={!demoMuted}
              onChange={(event) => setDemoMuted(!event.target.checked)}
            />{" "}
            Rhythm demo
          </label>
          <Select
            label="Sound"
            value={rhythmSound}
            onChange={setRhythmSound}
            options={[
              { value: "muted-guitar", label: "Muted Guitar" },
              { value: "woodblock", label: "Woodblock" },
              { value: "drum-kit", label: "Drum Kit" },
            ]}
          />
          <label>
            Volume
            <input
              max="100"
              min="0"
              onChange={(event) => setRhythmVolume(Number(event.target.value))}
              type="range"
              value={rhythmVolume}
            />
          </label>
          <span>
            {current.beatsPerMeasure}/4 · {bpm} BPM
          </span>
        </div>
      </section>
    </main>
  );
}
