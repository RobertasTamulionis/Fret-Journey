import {
  DRUM_STEP_COUNT,
  getDrumStepAtTime,
  getDrumStepDuration,
  getDrumStepTime,
} from "../src/features/audio/drumTransport";

const assert = (condition: unknown, message: string) => {
  if (!condition) throw new Error(message);
};

for (const bpm of [40, 60, 120, 180, 240]) {
  const duration = getDrumStepDuration(bpm);
  const origin = 3.25;
  assert(
    Math.abs(
      getDrumStepTime(origin, DRUM_STEP_COUNT, duration) -
        (origin + duration * 16),
    ) < 1e-12,
    `${bpm} BPM accumulated step time drifted`,
  );
  for (let step = 0; step < DRUM_STEP_COUNT; step += 1) {
    const time = getDrumStepTime(origin, step, duration) + duration * 0.5;
    assert(
      getDrumStepAtTime(time, origin, duration) === step,
      `${bpm} BPM visual step mismatch at ${step}`,
    );
  }
}

const duration120 = getDrumStepDuration(120);
assert(
  Math.abs(duration120 - 0.125) < 1e-12,
  "120 BPM must use 125 ms sixteenth notes",
);
assert(
  getDrumStepAtTime(0.5, 0, duration120) === 4,
  "Basic Rock snare step 5 timing mismatch",
);
assert(
  getDrumStepAtTime(1.5, 0, duration120) === 12,
  "Basic Rock snare step 13 timing mismatch",
);

console.log(
  "drum transport checks passed: 40/60/120/180/240 BPM, 16-step loop, snare steps 5/13",
);
