"use client";
import { useEffect, useRef, useState } from "react";
import {
  MetronomeEngine,
  type MetronomeSound,
  type MetronomeSubdivision,
} from "@/features/metronome";

const subdivisionLabels: Record<MetronomeSubdivision, string> = {
  quarters: "Quarter notes",
  eighths: "Eighth notes",
  triplets: "Triplets",
  sixteenths: "Sixteenths",
};
export default function MetronomePanel() {
  const engine = useRef<MetronomeEngine | null>(null);
  if (!engine.current) engine.current = new MetronomeEngine();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [bpm, setBpm] = useState(80);
  const [signature, setSignature] = useState(4);
  const [subdivision, setSubdivision] =
    useState<MetronomeSubdivision>("quarters");
  const [sound, setSound] = useState<MetronomeSound>("digital");
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(70);
  const [timer, setTimer] = useState(0);
  const [snapshot, setSnapshot] = useState(engine.current.getSnapshot());
  const taps = useRef<number[]>([]);
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    const unsubscribe = e.subscribe(setSnapshot);
    return () => {
      unsubscribe();
      e.dispose();
    };
  }, []);
  const configure = (next: Parameters<MetronomeEngine["configure"]>[0]) => {
    engine.current?.configure(next);
  };
  const updateBpm = (value: number) => {
    const next = Math.min(240, Math.max(30, Math.round(value)));
    setBpm(next);
    configure({ bpm: next });
  };
  const tap = () => {
    const now = performance.now();
    taps.current = [
      ...taps.current.filter((time) => now - time < 2400),
      now,
    ].slice(-6);
    const last = taps.current[taps.current.length - 1];
    if (taps.current.length > 1 && last !== undefined)
      updateBpm(60000 / ((last - taps.current[0]) / (taps.current.length - 1)));
  };
  if (!open)
    return (
      <button
        className="metronomeLauncher"
        onClick={() => setOpen(true)}
        type="button"
      >
        ♬ Metronome
      </button>
    );
  return (
    <aside
      aria-label="Metronome practice panel"
      className={`metronomePanel ${collapsed ? "metronomePanel--collapsed" : ""}`}
    >
      <header>
        <span className="metronomePanel__mark">♬</span>
        <strong>Metronome</strong>
        <button
          aria-label="Collapse metronome"
          onClick={() => setCollapsed(!collapsed)}
          type="button"
        >
          ⌄ {collapsed ? "Expand" : "Collapse"}
        </button>
        <button
          aria-label="Hide metronome"
          onClick={() => setOpen(false)}
          type="button"
        >
          ×
        </button>
      </header>
      {collapsed ? (
        <button
          className="metronomePanel__miniPlay"
          onClick={() =>
            snapshot.playing
              ? engine.current?.pause()
              : void engine.current?.start()
          }
          type="button"
        >
          <b>{bpm}</b> BPM <span>{snapshot.playing ? "Ⅱ" : "▶"}</span>
        </button>
      ) : (
        <div className="metronomePanel__body">
          <div className="metronomePanel__tempo">
            <label htmlFor="metronome-bpm">BPM</label>
            <input
              id="metronome-bpm"
              inputMode="numeric"
              max="240"
              min="30"
              onChange={(e) => updateBpm(Number(e.target.value))}
              type="number"
              value={bpm}
            />
            <span>Practice tempo</span>
          </div>
          <div className="metronomePanel__tempoRow">
            <button
              aria-label="Decrease BPM"
              onClick={() => updateBpm(bpm - 1)}
              type="button"
            >
              −
            </button>
            <input
              aria-label="Tempo"
              id="metronome-slider"
              max="240"
              min="30"
              onChange={(e) => updateBpm(Number(e.target.value))}
              type="range"
              value={bpm}
            />
            <button
              aria-label="Increase BPM"
              onClick={() => updateBpm(bpm + 1)}
              type="button"
            >
              +
            </button>
          </div>
          <div className="metronomePanel__beats">
            {Array.from({ length: signature }, (_, i) => (
              <span
                className={
                  snapshot.beat === i && snapshot.playing ? "is-active" : ""
                }
                key={`beat-${i + 1}`}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="metronomePanel__grid">
            <label>
              Time signature
              <select
                onChange={(e) => {
                  const value = e.target.value;
                  setSignature(Number(value));
                  configure({ signature: Number(value) });
                }}
                value={signature}
              >
                {[2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}/4
                  </option>
                ))}
                <option value="6">6/8</option>
              </select>
            </label>
            <label>
              Sound
              <select
                onChange={(e) => {
                  const value = e.target.value as MetronomeSound;
                  setSound(value);
                  configure({ sound: value });
                }}
                value={sound}
              >
                <option value="digital">Classic digital</option>
                <option value="woodblock">Woodblock</option>
                <option value="sticks">Drumsticks</option>
                <option value="hihat">Hi-hat</option>
              </select>
            </label>
            <label>
              Subdivision
              <select
                onChange={(e) => {
                  const value = e.target.value as MetronomeSubdivision;
                  setSubdivision(value);
                  configure({ subdivision: value });
                }}
                value={subdivision}
              >
                {Object.entries(subdivisionLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="metronomePanel__options">
            <label>
              <input
                checked={muted}
                onChange={(e) => {
                  setMuted(e.target.checked);
                  configure({ muted: e.target.checked });
                }}
                type="checkbox"
              />{" "}
              Mute
            </label>
            <label>
              Volume{" "}
              <input
                aria-label="Volume"
                max="100"
                min="0"
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setVolume(value);
                  configure({ volume: value });
                }}
                type="range"
                value={volume}
              />
            </label>
          </div>
          <label className="metronomePanel__timer">
            Practice timer{" "}
            <select
              onChange={(e) => {
                const value = Number(e.target.value);
                setTimer(value);
                configure({ timerSeconds: value });
              }}
              value={timer}
            >
              <option value="0">Off</option>
              <option value="60">1 minute</option>
              <option value="300">5 minutes</option>
              <option value="600">10 minutes</option>
            </select>
            {timer > 0 && (
              <span>
                {Math.ceil(snapshot.remainingSeconds / 60)}:
                {String(Math.ceil(snapshot.remainingSeconds % 60)).padStart(
                  2,
                  "0",
                )}
              </span>
            )}
          </label>
          <div className="metronomePanel__actions">
            <button
              className="metronomePanel__primary"
              onClick={() =>
                snapshot.playing
                  ? engine.current?.pause()
                  : void engine.current?.start()
              }
              type="button"
            >
              {snapshot.playing ? "Pause" : "Start"}
            </button>
            <button onClick={() => engine.current?.stop()} type="button">
              Stop
            </button>
            <button onClick={tap} type="button">
              Tap tempo
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
