import { drsDrumKitManifest } from "./drsDrumKitManifest";

export type DrsInstrumentId = keyof typeof drsDrumKitManifest.instruments;

type ActiveHatVoice = { gain: GainNode; source: AudioBufferSourceNode };
type ActiveVoice = ActiveHatVoice & { instrument: DrsInstrumentId };

const chokeTargets = new Set<DrsInstrumentId>(["closedHiHat", "pedalHiHat"]);

export class DrsDrumSampler {
  private readonly bufferCache = new Map<string, Promise<AudioBuffer>>();
  private readonly roundRobinCounters = new Map<DrsInstrumentId, number>();
  private readonly activeOpenHats = new Set<ActiveHatVoice>();
  private readonly activeVoices = new Set<ActiveVoice>();
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private instrumentGains = new Map<DrsInstrumentId, GainNode>();
  private instrumentPans = new Map<DrsInstrumentId, StereoPannerNode>();

  async initialize(): Promise<void> {
    if (!this.context) {
      this.context = new AudioContext();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.55;
      this.masterGain.connect(this.context.destination);
      for (const id of Object.keys(
        drsDrumKitManifest.instruments,
      ) as DrsInstrumentId[]) {
        const gain = this.context.createGain();
        const pan = this.context.createStereoPanner();
        gain.gain.value = 0.8;
        pan.pan.value = 0;
        gain.connect(pan).connect(this.masterGain);
        this.instrumentGains.set(id, gain);
        this.instrumentPans.set(id, pan);
      }
    }
    if (this.context.state !== "running") await this.context.resume();
  }

  get state(): AudioContextState | "uninitialized" {
    return this.context?.state ?? "uninitialized";
  }

  get currentTime(): number {
    return this.context?.currentTime ?? 0;
  }

  setMasterVolume(value: number): void {
    this.masterGain?.gain.setTargetAtTime(value, this.currentTime, 0.01);
  }

  setInstrumentVolume(id: DrsInstrumentId, value: number): void {
    this.instrumentGains
      .get(id)
      ?.gain.setTargetAtTime(value, this.currentTime, 0.01);
  }

  setInstrumentPan(id: DrsInstrumentId, value: number): void {
    this.instrumentPans
      .get(id)
      ?.pan.setTargetAtTime(value, this.currentTime, 0.01);
  }

  async play(
    id: DrsInstrumentId,
    velocity: number,
    roundRobin: number | "auto" = "auto",
    atTime = this.currentTime + 0.005,
  ): Promise<void> {
    await this.initialize();
    const instrument = drsDrumKitManifest.instruments[id];
    const candidates = instrument.samples.filter(
      (sample) =>
        velocity >= sample.velocity.low && velocity <= sample.velocity.high,
    );
    const fallback = instrument.samples.reduce((closest, sample) =>
      Math.abs(sample.velocity.low - velocity) <
      Math.abs(closest.velocity.low - velocity)
        ? sample
        : closest,
    );
    const available = candidates.length > 0 ? candidates : [fallback];
    const selectedRoundRobin =
      roundRobin === "auto"
        ? this.nextRoundRobin(
            id,
            available.map((sample) => sample.roundRobin),
          )
        : roundRobin;
    const sample =
      available.find(
        (candidate) => candidate.roundRobin === selectedRoundRobin,
      ) ?? available[0];
    if (!sample) return;

    if (chokeTargets.has(id)) this.chokeOpenHiHat(atTime);
    const buffer = await this.loadBuffer(sample.file);
    if (!this.context || !this.instrumentGains.get(id)) return;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    gain.gain.value = Math.max(0.08, Math.min(1, velocity / 127));
    const instrumentGain = this.instrumentGains.get(id);
    if (!instrumentGain) return;
    source.connect(gain).connect(instrumentGain);
    const voice = { gain, source, instrument: id };
    this.activeVoices.add(voice);
    if (id === "openHiHat") this.activeOpenHats.add(voice);
    source.addEventListener(
      "ended",
      () => {
        this.activeOpenHats.delete(voice);
        this.activeVoices.delete(voice);
      },
      {
        once: true,
      },
    );
    source.start(atTime);
  }

  async preload(ids: readonly DrsInstrumentId[]): Promise<void> {
    await this.initialize();
    const files = new Set(
      ids.flatMap((id) =>
        drsDrumKitManifest.instruments[id].samples.map((sample) => sample.file),
      ),
    );
    await Promise.all([...files].map((file) => this.loadBuffer(file)));
  }

  stopAll(): void {
    const stopAt = this.currentTime + 0.005;
    for (const voice of this.activeVoices) {
      voice.gain.gain.cancelScheduledValues(stopAt);
      voice.gain.gain.setTargetAtTime(0.001, stopAt, 0.003);
      try {
        voice.source.stop(stopAt + 0.02);
      } catch {
        // The source may already have ended.
      }
    }
    this.activeVoices.clear();
    this.activeOpenHats.clear();
  }

  async dispose(): Promise<void> {
    this.stopAll();
    this.bufferCache.clear();
    this.instrumentGains.clear();
    this.instrumentPans.clear();
    if (this.context) await this.context.close();
    this.context = null;
    this.masterGain = null;
  }

  private nextRoundRobin(
    id: DrsInstrumentId,
    available: readonly number[],
  ): number {
    const previous = this.roundRobinCounters.get(id) ?? -1;
    const next =
      available[(available.indexOf(previous) + 1) % available.length] ??
      available[0];
    this.roundRobinCounters.set(id, next);
    return next;
  }

  private chokeOpenHiHat(atTime: number): void {
    for (const voice of this.activeOpenHats) {
      voice.gain.gain.cancelScheduledValues(atTime);
      voice.gain.gain.setValueAtTime(
        Math.max(0.001, voice.gain.gain.value),
        atTime,
      );
      voice.gain.gain.exponentialRampToValueAtTime(0.001, atTime + 0.035);
      try {
        voice.source.stop(atTime + 0.04);
      } catch {
        // The source may already have ended.
      }
    }
    this.activeOpenHats.clear();
  }

  private loadBuffer(url: string): Promise<AudioBuffer> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;
    const promise = fetch(url)
      .then((response) => {
        if (!response.ok)
          throw new Error(`Unable to load ${url} (${response.status})`);
        return response.arrayBuffer();
      })
      .then((data) => {
        if (!this.context) throw new Error("Audio context is not initialized");
        return this.context.decodeAudioData(data);
      });
    this.bufferCache.set(url, promise);
    return promise;
  }
}
