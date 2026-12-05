"use client";

import { useEffect, useState } from "react";
import {
  type ArrangementRequest,
  type ArrangementResult,
  createArrangementEngine,
} from "@/features/progression-arrangements";
import { getCurrentExplorerResult } from "./selection";

// One lazy engine for this tab, shared across Explorer workspace visits.
let sessionEngine: ReturnType<typeof createArrangementEngine> | undefined;

export const useExplorerArrangement = (
  identity: string,
  request: ArrangementRequest,
): ArrangementResult | null => {
  const [completed, setCompleted] = useState<{
    identity: string;
    result: ArrangementResult;
  } | null>(null);

  useEffect(() => {
    const queuedAt = performance.now();
    // Leave a paint for the loading state and coalesce changes before the
    // synchronous search starts. Once it starts it occupies the main thread.
    let generationFrame = 0;
    const paintFrame = requestAnimationFrame(() => {
      generationFrame = requestAnimationFrame(() => {
        const startedAt = performance.now();
        sessionEngine ??= createArrangementEngine();
        const result = sessionEngine.generate(request);
        const end = performance.now();
        performance.clearMeasures("progression-explorer:arrangement");
        performance.measure("progression-explorer:arrangement", {
          start: queuedAt,
          end,
          detail: {
            generationMs: end - startedAt,
            cached: result.metrics.arrangementCacheHit,
            steps: request.progression.steps.length,
            strings: request.guitar.stringCount,
          },
        });
        setCompleted({ identity, result });
      });
    });
    return () => {
      cancelAnimationFrame(paintFrame);
      cancelAnimationFrame(generationFrame);
    };
  }, [identity, request]);

  return getCurrentExplorerResult(identity, completed);
};
