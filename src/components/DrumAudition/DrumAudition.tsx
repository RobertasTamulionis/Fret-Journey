"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DrsDrumSampler,
  type DrsInstrumentId,
} from "@/features/audio/DrsDrumSampler";
import { drsDrumKitManifest } from "@/features/audio/drsDrumKitManifest";
import "./drumAudition.scss";

type Pad = { id: DrsInstrumentId; label: string };
type PatternHit = { beat: number; id: DrsInstrumentId; velocity: number };

const pads: Pad[] = [
  { id: "kick", label: "Kick" },
  { id: "kickContact", label: "Contact Kick" },
  { id: "snare", label: "Snare" },
  { id: "closedHiHat", label: "Closed Hi-hat" },
  { id: "openHiHat", label: "Open Hi-hat" },
  { id: "pedalHiHat", label: "Pedal Hi-hat" },
  { id: "ride", label: "Ride Tip" },
  { id: "rideShank", label: "Ride Shank" },
  { id: "rideBell", label: "Ride Bell" },
  { id: "crashLeft", label: "Crash Left" },
  { id: "crashRight", label: "Crash Right" },
  { id: "highTom", label: "High Tom" },
  { id: "floorTomHigh", label: "Floor Tom High" },
  { id: "floorTomLow", label: "Floor Tom Low" },
];

const patterns: Record<string, { bpm: number; hits: PatternHit[] }> = {
  "Basic Rock": {
    bpm: 110,
    hits: [
      ...[0, 1, 2, 3].flatMap((bar) => [
        { beat: bar, id: "kick" as const, velocity: 104 },
        { beat: bar + 0.5, id: "closedHiHat" as const, velocity: 72 },
        { beat: bar + 1, id: "snare" as const, velocity: 94 },
        { beat: bar + 1.5, id: "closedHiHat" as const, velocity: 70 },
        { beat: bar + 2, id: "kick" as const, velocity: 100 },
        { beat: bar + 2, id: "closedHiHat" as const, velocity: 74 },
        { beat: bar + 3, id: "snare" as const, velocity: 92 },
        { beat: bar + 3.5, id: "closedHiHat" as const, velocity: 68 },
      ]),
    ] as PatternHit[],
  },
  "Hard Rock": {
    bpm: 128,
    hits: [
      { beat: 0, id: "kick", velocity: 122 },
      { beat: 0, id: "closedHiHat", velocity: 105 },
      { beat: 1, id: "snare", velocity: 118 },
      { beat: 1, id: "closedHiHat", velocity: 88 },
      { beat: 2, id: "kick", velocity: 112 },
      { beat: 2.5, id: "kick", velocity: 102 },
      { beat: 2, id: "closedHiHat", velocity: 104 },
      { beat: 3, id: "snare", velocity: 120 },
      { beat: 3, id: "crashLeft", velocity: 110 },
      { beat: 3.5, id: "closedHiHat", velocity: 88 },
    ],
  },
  Metal: {
    bpm: 160,
    hits: [
      { beat: 0, id: "kick", velocity: 112 },
      { beat: 0.25, id: "kick", velocity: 92 },
      { beat: 0.5, id: "kick", velocity: 92 },
      { beat: 0.75, id: "kick", velocity: 92 },
      { beat: 1, id: "kick", velocity: 112 },
      { beat: 1.25, id: "kick", velocity: 92 },
      { beat: 1.5, id: "kick", velocity: 92 },
      { beat: 1.75, id: "kick", velocity: 92 },
      { beat: 2, id: "kick", velocity: 112 },
      { beat: 2.25, id: "kick", velocity: 92 },
      { beat: 2.5, id: "kick", velocity: 92 },
      { beat: 2.75, id: "kick", velocity: 92 },
      { beat: 3, id: "kick", velocity: 112 },
      { beat: 3.25, id: "kick", velocity: 92 },
      { beat: 3.5, id: "kick", velocity: 92 },
      { beat: 3.75, id: "kick", velocity: 92 },
      { beat: 1, id: "snare" as const, velocity: 116 },
      { beat: 3, id: "snare" as const, velocity: 116 },
      { beat: 0, id: "crashRight" as const, velocity: 108 },
      { beat: 0.5, id: "closedHiHat" as const, velocity: 72 },
      { beat: 1.5, id: "closedHiHat" as const, velocity: 72 },
      { beat: 2.5, id: "closedHiHat" as const, velocity: 72 },
      { beat: 3.5, id: "closedHiHat" as const, velocity: 72 },
    ] as PatternHit[],
  },
  "Half-time Breakdown": {
    bpm: 78,
    hits: [
      { beat: 0, id: "kick", velocity: 124 },
      { beat: 1.5, id: "kick", velocity: 110 },
      { beat: 2, id: "snare", velocity: 124 },
      { beat: 0, id: "crashLeft", velocity: 112 },
      { beat: 1, id: "closedHiHat", velocity: 58 },
      { beat: 3, id: "closedHiHat", velocity: 62 },
    ],
  },
  "Drum Fill": {
    bpm: 116,
    hits: [
      { beat: 0, id: "kick", velocity: 112 },
      { beat: 0, id: "crashLeft", velocity: 108 },
      { beat: 0.5, id: "snare", velocity: 94 },
      { beat: 1, id: "highTom", velocity: 98 },
      { beat: 1.5, id: "highTom", velocity: 110 },
      { beat: 2, id: "floorTomHigh", velocity: 104 },
      { beat: 2.5, id: "floorTomHigh", velocity: 114 },
      { beat: 3, id: "floorTomLow", velocity: 110 },
      { beat: 3.5, id: "floorTomLow", velocity: 122 },
      { beat: 4, id: "kick", velocity: 118 },
      { beat: 4, id: "crashRight", velocity: 112 },
    ],
  },
};

const velocityOptions = [
  [45, "Soft"],
  [85, "Medium"],
  [118, "Hard"],
] as const;

export default function DrumAudition() {
  const sampler = useRef<DrsDrumSampler | null>(null);
  const scheduler = useRef<number | null>(null);
  const nextHit = useRef(0);
  const [status, setStatus] = useState("Audio not initialized");
  const [master, setMaster] = useState(0.8);
  const [velocity, setVelocity] = useState(85);
  const [roundRobin, setRoundRobin] = useState<number | "auto">("auto");
  const [selectedPattern, setSelectedPattern] = useState("Basic Rock");
  const [bpm, setBpm] = useState(patterns["Basic Rock"].bpm);
  const [playing, setPlaying] = useState(false);
  const [volumes, setVolumes] = useState<Record<string, number>>(() =>
    Object.fromEntries(pads.map(({ id }) => [id, 0.8])),
  );
  const [pans, setPans] = useState<Record<string, number>>(() =>
    Object.fromEntries(pads.map(({ id }) => [id, 0])),
  );

  const allRoundRobins = useMemo(
    () =>
      Array.from(
        new Set(
          pads.flatMap(({ id }) =>
            drsDrumKitManifest.instruments[id].samples.map(
              (sample) => sample.roundRobin,
            ),
          ),
        ),
      ),
    [],
  );

  useEffect(() => {
    return () => {
      if (scheduler.current) window.clearInterval(scheduler.current);
      void sampler.current?.dispose();
    };
  }, []);

  const ensureSampler = async () => {
    if (!sampler.current) sampler.current = new DrsDrumSampler();
    try {
      await sampler.current.initialize();
      sampler.current.setMasterVolume(master);
      setStatus(`Ready (${sampler.current.state})`);
      return sampler.current;
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Audio initialization failed",
      );
      return null;
    }
  };

  const trigger = async (id: DrsInstrumentId, hitVelocity = velocity) => {
    const active = await ensureSampler();
    if (!active) return;
    active.setInstrumentVolume(id, volumes[id] ?? 0.8);
    active.setInstrumentPan(id, pans[id] ?? 0);
    try {
      await active.play(id, hitVelocity, roundRobin);
      setStatus(`Playing ${pads.find((pad) => pad.id === id)?.label ?? id}`);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Sample decode failed",
      );
    }
  };

  const stopPattern = () => {
    if (scheduler.current) window.clearInterval(scheduler.current);
    scheduler.current = null;
    setPlaying(false);
    sampler.current?.stopAll();
    setStatus("Stopped");
  };

  const startPattern = async () => {
    const active = await ensureSampler();
    if (!active) return;
    stopPattern();
    const hits = patterns[selectedPattern].hits;
    const secondsPerBeat = 60 / bpm;
    const start = active.currentTime + 0.06;
    nextHit.current = 0;
    const schedule = () => {
      const horizon = active.currentTime + 0.12;
      while (
        nextHit.current < hits.length &&
        start + hits[nextHit.current].beat * secondsPerBeat < horizon
      ) {
        const hit = hits[nextHit.current++];
        void active.play(
          hit.id,
          hit.velocity,
          "auto",
          start + hit.beat * secondsPerBeat,
        );
      }
      if (
        nextHit.current >= hits.length &&
        active.currentTime >
          start +
            (Math.max(...hits.map((hit) => hit.beat)) + 0.7) * secondsPerBeat
      ) {
        stopPattern();
      }
    };
    setPlaying(true);
    setStatus(`Playing ${selectedPattern}`);
    schedule();
    scheduler.current = window.setInterval(schedule, 25);
  };

  return (
    <main className="drumAudition">
      <header className="drumAudition__header">
        <div>
          <p className="eyebrow">Development audio lab</p>
          <h1>DRSKit audition</h1>
          <p>
            Listen to the curated DRSKit layers before the drum machine is
            designed.
          </p>
        </div>
        <div className="drumAudition__status" aria-live="polite">
          {status}
        </div>
      </header>

      <section className="drumAudition__toolbar" aria-label="Audition controls">
        <label>
          Master volume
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
        <label>
          Velocity
          <select
            value={velocity}
            onChange={(event) => setVelocity(Number(event.target.value))}
          >
            {velocityOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Round robin
          <select
            value={roundRobin}
            onChange={(event) =>
              setRoundRobin(
                event.target.value === "auto"
                  ? "auto"
                  : Number(event.target.value),
              )
            }
          >
            <option value="auto">Auto alternate</option>
            {allRoundRobins.map((value) => (
              <option key={value} value={value}>
                Variant {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          BPM <output>{bpm}</output>
          <input
            type="range"
            min="60"
            max="180"
            value={bpm}
            onChange={(event) => setBpm(Number(event.target.value))}
          />
        </label>
      </section>

      <section
        className="drumAudition__patterns"
        aria-label="Audition patterns"
      >
        <select
          value={selectedPattern}
          onChange={(event) => {
            const name = event.target.value;
            setSelectedPattern(name);
            setBpm(patterns[name].bpm);
          }}
        >
          {Object.keys(patterns).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void (playing ? stopPattern() : startPattern())}
        >
          {playing ? "Stop pattern" : "Play pattern"}
        </button>
      </section>

      <section className="drumAudition__pads" aria-label="Drum pads">
        {pads.map(({ id, label }) => (
          <article className="drumAudition__pad" key={id}>
            <button type="button" onClick={() => void trigger(id)}>
              {label}
            </button>
            <label>
              Volume
              <input
                aria-label={`${label} volume`}
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes[id]}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setVolumes((current) => ({ ...current, [id]: value }));
                  sampler.current?.setInstrumentVolume(id, value);
                }}
              />
            </label>
            <label>
              Pan
              <input
                aria-label={`${label} pan`}
                type="range"
                min="-1"
                max="1"
                step="0.01"
                value={pans[id]}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setPans((current) => ({ ...current, [id]: value }));
                  sampler.current?.setInstrumentPan(id, value);
                }}
              />
            </label>
          </article>
        ))}
      </section>
    </main>
  );
}
