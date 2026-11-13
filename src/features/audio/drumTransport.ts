export const DRUM_STEP_COUNT = 16;
export const DRUM_STEPS_PER_BEAT = 4;

export const getDrumStepDuration = (bpm: number): number =>
  60 / bpm / DRUM_STEPS_PER_BEAT;

export const getDrumStepTime = (
  origin: number,
  step: number,
  stepDuration: number,
): number => origin + step * stepDuration;

export const getDrumStepAtTime = (
  currentTime: number,
  origin: number,
  stepDuration: number,
): number => {
  const elapsedStep = Math.floor((currentTime - origin) / stepDuration);
  return ((elapsedStep % DRUM_STEP_COUNT) + DRUM_STEP_COUNT) % DRUM_STEP_COUNT;
};
