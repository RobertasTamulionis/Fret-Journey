export type DrsDrumArticulation =
  | "normal"
  | "contact"
  | "closed"
  | "open"
  | "pedal"
  | "tip"
  | "shank"
  | "bell";

export type DrsDrumSample = {
  articulation: DrsDrumArticulation;
  file: string;
  roundRobin: number;
  velocity: { high: number; low: number };
};

export type DrsDrumInstrument = {
  midiNote: number;
  samples: readonly DrsDrumSample[];
  sourceChannels: readonly string[];
};

const assetRoot = "/audio/drums/drs";

const velocityBands = {
  six: [
    { low: 1, high: 21 },
    { low: 22, high: 42 },
    { low: 43, high: 63 },
    { low: 64, high: 84 },
    { low: 85, high: 105 },
    { low: 106, high: 127 },
  ],
  five: [
    { low: 1, high: 25 },
    { low: 26, high: 50 },
    { low: 51, high: 76 },
    { low: 77, high: 101 },
    { low: 102, high: 127 },
  ],
  eight: [
    { low: 1, high: 15 },
    { low: 16, high: 31 },
    { low: 32, high: 47 },
    { low: 48, high: 63 },
    { low: 64, high: 79 },
    { low: 80, high: 95 },
    { low: 96, high: 111 },
    { low: 112, high: 127 },
  ],
} as const;

const samples = (
  name: string,
  articulation: DrsDrumArticulation,
  bands: readonly { low: number; high: number }[],
  roundRobins: readonly number[],
): readonly DrsDrumSample[] =>
  bands.flatMap((velocity, index) =>
    roundRobins.map((roundRobin) => ({
      articulation,
      file: `${assetRoot}/${name}-v${index + 1}-rr${roundRobin}.flac`,
      roundRobin,
      velocity,
    })),
  );

export const drsDrumKitManifest = {
  id: "drs-kit-v1-browser-curated",
  format: "flac",
  sampleRateHz: 44100,
  channels: 1,
  instruments: {
    kick: {
      midiNote: 36,
      samples: samples("kick", "normal", velocityBands.six, [1, 2]),
      sourceChannels: ["Kdrum_back"],
    },
    kickContact: {
      midiNote: 35,
      samples: samples("kick-contact", "contact", velocityBands.six, [1, 2]),
      sourceChannels: ["Kdrum_back"],
    },
    snare: {
      midiNote: 38,
      samples: samples("snare", "normal", velocityBands.eight, [1, 2]),
      sourceChannels: ["Snare_top"],
    },
    closedHiHat: {
      midiNote: 42,
      samples: samples("closed-hihat", "closed", velocityBands.five, [1, 2]),
      sourceChannels: ["Hihat"],
    },
    openHiHat: {
      midiNote: 46,
      samples: samples("open-hihat", "open", velocityBands.five, [1, 2]),
      sourceChannels: ["Hihat"],
    },
    pedalHiHat: {
      midiNote: 44,
      samples: samples("pedal-hihat", "pedal", velocityBands.five, [1]),
      sourceChannels: ["Hihat"],
    },
    ride: {
      midiNote: 51,
      samples: samples("ride-tip", "tip", velocityBands.five, [1]),
      sourceChannels: ["Ride"],
    },
    rideShank: {
      midiNote: 53,
      samples: samples("ride-shank", "shank", velocityBands.five, [1]),
      sourceChannels: ["Ride"],
    },
    rideBell: {
      midiNote: 53,
      samples: samples("ride-bell", "bell", velocityBands.five, [1]),
      sourceChannels: ["Ride"],
    },
    crashLeft: {
      midiNote: 54,
      samples: samples("crash-left", "tip", velocityBands.five, [1]),
      sourceChannels: ["OHL"],
    },
    crashRight: {
      midiNote: 55,
      samples: samples("crash-right", "tip", velocityBands.five, [1]),
      sourceChannels: ["OHR"],
    },
    highTom: {
      midiNote: 47,
      samples: samples("high-tom", "normal", velocityBands.six, [1]),
      sourceChannels: ["Tom1"],
    },
    floorTomHigh: {
      midiNote: 43,
      samples: samples("floor-tom-high", "normal", velocityBands.six, [1]),
      sourceChannels: ["Tom2"],
    },
    floorTomLow: {
      midiNote: 41,
      samples: samples("floor-tom-low", "normal", velocityBands.six, [1]),
      sourceChannels: ["Tom3"],
    },
  } satisfies Record<string, DrsDrumInstrument>,
  source: {
    authors: ["Lars Muldjord", "Bent Bisballe Nyeng", "Jes Eiler / DRSDrums"],
    license: "CC BY 4.0",
    sourceVersion: "DRSKit v1.0",
    modifications: [
      "Curated mapped velocity and round-robin regions from the original FLAC library.",
      "Renamed files for the Fret Journey drum manifest; source audio remains lossless mono FLAC.",
      "Selected close/overhead channels are kept separate for future Web Audio level and pan control.",
    ],
  },
} as const;
