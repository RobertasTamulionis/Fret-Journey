export type MetronomeSubdivision =
  | "quarters"
  | "eighths"
  | "triplets"
  | "sixteenths";
export type MetronomeSound = "digital" | "woodblock" | "sticks" | "hihat";
export type MetronomeSnapshot = {
  playing: boolean;
  beat: number;
  subdivision: number;
  remainingSeconds: number;
};

const subdivisions: Record<MetronomeSubdivision, number> = {
  quarters: 1,
  eighths: 2,
  triplets: 3,
  sixteenths: 4,
};
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

export class MetronomeEngine {
  private context: AudioContext | null = null;
  private gain: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private nextPulse = 0;
  private runStarted = 0;
  private elapsedBeforePause = 0;
  private playing = false;
  private generation = 0;
  private listeners = new Set<(snapshot: MetronomeSnapshot) => void>();
  private config = {
    bpm: 80,
    signature: 4,
    subdivision: "quarters" as MetronomeSubdivision,
    volume: 70,
    muted: false,
    sound: "digital" as MetronomeSound,
    timerSeconds: 0,
  };

  configure(next: Partial<typeof this.config>) {
    this.config = {
      ...this.config,
      ...next,
      bpm: clamp(next.bpm ?? this.config.bpm, 30, 240),
    };
    if (this.playing) {
      this.nextTime = this.context?.currentTime ?? this.nextTime;
      this.schedule();
    }
    this.emit();
  }
  subscribe(listener: (snapshot: MetronomeSnapshot) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  getSnapshot(): MetronomeSnapshot {
    const elapsed =
      this.playing && this.context
        ? this.elapsedBeforePause +
          Math.max(0, this.context.currentTime - this.runStarted)
        : this.elapsedBeforePause;
    const pulsePosition =
      elapsed * (this.config.bpm / 60) * subdivisions[this.config.subdivision];
    const currentPulse = this.playing ? Math.floor(pulsePosition) : 0;
    return {
      playing: this.playing,
      beat:
        Math.floor(currentPulse / subdivisions[this.config.subdivision]) %
        this.config.signature,
      subdivision: currentPulse % subdivisions[this.config.subdivision],
      remainingSeconds: this.config.timerSeconds
        ? Math.max(0, this.config.timerSeconds - elapsed)
        : 0,
    };
  }
  async start() {
    this.context ??= new AudioContext();
    if (this.context.state === "suspended") await this.context.resume();
    if (this.playing) return;
    this.gain ??= this.context.createGain();
    this.gain.connect(this.context.destination);
    this.playing = true;
    this.runStarted = this.context.currentTime;
    this.nextTime = this.runStarted + 0.05;
    this.nextPulse = 0;
    this.generation++;
    this.schedule();
    this.emit();
  }
  pause() {
    if (!this.playing || !this.context) return;
    this.elapsedBeforePause += Math.max(
      0,
      this.context.currentTime - this.runStarted,
    );
    this.playing = false;
    this.cancel();
    this.emit();
  }
  stop() {
    this.playing = false;
    this.elapsedBeforePause = 0;
    this.nextPulse = 0;
    this.cancel();
    this.emit();
  }
  dispose() {
    this.stop();
    this.listeners.clear();
    if (this.context && this.context.state !== "closed")
      void this.context.close();
    this.context = null;
  }
  private cancel() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    this.generation++;
  }
  private schedule() {
    if (!this.playing || !this.context) return;
    const generation = this.generation;
    const horizon = this.context.currentTime + 0.12;
    const unit = 60 / this.config.bpm / subdivisions[this.config.subdivision];
    while (this.nextTime < horizon) {
      const pulse = this.nextPulse++;
      this.click(this.nextTime, pulse);
      this.nextTime += unit;
    }
    if (this.config.timerSeconds && this.getSnapshot().remainingSeconds <= 0) {
      this.stop();
      return;
    }
    this.timer = window.setTimeout(() => {
      if (generation === this.generation) this.schedule();
    }, 25);
    this.emit();
  }
  private click(time: number, _pulse: number) {
    if (!this.context || !this.gain || this.config.muted) return;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    const accented = false;
    const frequencies = {
      digital: accented ? 1500 : 900,
      woodblock: accented ? 850 : 620,
      sticks: accented ? 1200 : 1000,
      hihat: accented ? 5200 : 3800,
    };
    osc.frequency.value = frequencies[this.config.sound];
    osc.type = this.config.sound === "hihat" ? "square" : "sine";
    const level = (this.config.volume / 100) ** 2 * (accented ? 0.24 : 0.16);
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      time + (this.config.sound === "hihat" ? 0.035 : 0.07),
    );
    osc.connect(gain).connect(this.gain);
    osc.start(time);
    osc.stop(time + 0.08);
  }
  private emit() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach((listener) => {
      listener(snapshot);
    });
  }
}
