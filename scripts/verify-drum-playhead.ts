import assert from "node:assert/strict";
import { compile } from "sass";
import {
  DRUM_STEP_COUNT,
  getDrumStepAtTime,
  getDrumStepDuration,
} from "../src/features/audio/drumTransport";

// Exercise the emitted CSS: the DOM indexes already agree, but inherited
// button color transitions previously made the grid paint one step behind.
const { css } = compile("src/components/DrumMachine/drumMachine.scss");
const cellRule = css.match(
  /\.drumMachine__row > \.drumMachine__cell\s*\{([^}]+)\}/,
)?.[1];
assert.ok(cellRule, "Grid cells need a scoped transition override");
const properties = cellRule.match(/transition-property:\s*([^;]+);/)?.[1];
assert.ok(properties, "Grid cells must override global button transitions");
for (const property of properties.split(",").map((value) => value.trim())) {
  assert.ok(
    ["translate", "scale", "box-shadow", "filter", "opacity", "none"].includes(
      property,
    ),
    `Playhead colors must update immediately, found transition: ${property}`,
  );
}

for (let step = 0; step < DRUM_STEP_COUNT; step += 1) {
  const selector = `.drumMachine__grid[data-current-step="${step}"] .drumMachine__cell--${step}`;
  assert.ok(css.includes(`${selector} {`), `Missing column ${step + 1}`);
  assert.ok(
    css.includes(`${selector}.is-active {`),
    `Missing enabled column ${step + 1}`,
  );
}

for (const bpm of [40, 112, 240]) {
  const duration = getDrumStepDuration(bpm);
  for (const loop of [1, 2, 3]) {
    const boundary = loop * DRUM_STEP_COUNT * duration;
    assert.equal(getDrumStepAtTime(boundary - duration / 2, 0, duration), 15);
    assert.equal(getDrumStepAtTime(boundary + duration / 2, 0, duration), 0);
  }
}

console.log(
  "drum playhead checks passed: all 16 zero-based columns, immediate highlight colors, 16-to-1 wraparound",
);
