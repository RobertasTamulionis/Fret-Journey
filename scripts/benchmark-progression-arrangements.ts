import assert from "node:assert/strict";
import os from "node:os";
import { createArrangementEngine } from "../src/features/progression-arrangements";
import {
  arrangementFixtures as fixtures,
  guitarFor,
} from "./arrangement-fixtures";

const median = (values: number[]): string =>
  values.sort((a, b) => a - b)[Math.floor(values.length / 2)].toFixed(3);

console.log(
  `${process.version} · ${os.platform()} ${os.arch()} · ${os.cpus()[0]?.model ?? "unknown CPU"} · median of five runs (ms)`,
);
const rows = [];
for (const preset of ["6-standard-e", "7-drop-a", "8-drop-e"] as const) {
  for (const progression of [fixtures.em, fixtures.eight]) {
    const request = {
      progression,
      guitar: guitarFor(preset),
      policyId: "smooth-voice-leading",
    } as const;
    const runs = Array.from({ length: 5 }, () => {
      const engine = createArrangementEngine();
      const measure = (maxArrangements = 3) => {
        const start = performance.now();
        const result = engine.generate({ ...request, maxArrangements });
        const elapsed = performance.now() - start;
        assert.equal(result.status, "available");
        return { result, elapsed };
      };
      const cold = measure();
      const warm = measure();
      const warmCandidates = measure(2);
      assert.ok(warm.result.metrics.arrangementCacheHit);
      assert.equal(warmCandidates.result.metrics.candidateSearches, 0);
      assert.ok(warmCandidates.result.metrics.candidateCacheHits > 0);
      return { cold, warm, warmCandidates };
    });
    const { result } = runs[0].cold;
    rows.push({
      preset,
      steps: progression.steps.length,
      searches: result.metrics.candidateSearches,
      reused: result.metrics.requestReuses,
      candidates: result.search.steps.reduce(
        (sum, step) => sum + step.candidateCount,
        0,
      ),
      truncatedSteps: result.search.steps.filter((step) => step.truncated)
        .length,
      cold: median(runs.map(({ cold }) => cold.elapsed)),
      candidateSearch: median(
        runs.map(({ cold }) => cold.result.metrics.candidateMs),
      ),
      optimization: median(
        runs.map(({ cold }) => cold.result.metrics.optimizationMs),
      ),
      warmCandidates: median(
        runs.map(({ warmCandidates }) => warmCandidates.elapsed),
      ),
      warmArrangement: median(runs.map(({ warm }) => warm.elapsed)),
    });
  }
}
console.table(rows);
