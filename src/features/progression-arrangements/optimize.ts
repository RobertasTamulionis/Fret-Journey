/** Edge matrices are indexed by the source candidate, then destination. */
export type CandidateGraph = Readonly<{
  grips: readonly (readonly number[])[];
  transitions: readonly (readonly (readonly number[])[])[];
  closure?: readonly (readonly number[])[];
}>;

type Path = Readonly<{ indices: readonly number[]; cost: number }>;

const comparePaths = (a: Path, b: Path): number => {
  if (a.cost !== b.cost) return a.cost - b.cost;
  for (let i = 0; i < a.indices.length; i++) {
    if (a.indices[i] !== b.indices[i]) return a.indices[i] - b.indices[i];
  }
  return 0;
};

const bestPath = (graph: CandidateGraph, start: number): Path | undefined => {
  let previous = graph.grips[0].map((cost, i): Path | undefined =>
    i === start ? { indices: [i], cost } : undefined,
  );
  for (let step = 1; step < graph.grips.length; step++) {
    const edges = graph.transitions[step - 1];
    previous = graph.grips[step].map((cost, to) => {
      let best: Path | undefined;
      previous.forEach((path, from) => {
        if (!path) return;
        const candidate = {
          indices: path.indices,
          cost: path.cost + edges[from][to] + cost,
        };
        if (!best || comparePaths(candidate, best) < 0) best = candidate;
      });
      return best && { indices: [...best.indices, to], cost: best.cost };
    });
  }
  let best: Path | undefined;
  previous.forEach((path, end) => {
    if (!path) return;
    const candidate = {
      ...path,
      cost: path.cost + (graph.closure?.[end][start] ?? 0),
    };
    if (!best || comparePaths(candidate, best) < 0) best = candidate;
  });
  return best;
};

/** The best path per starting candidate. The first result is exact for this graph. */
export const optimizeCandidateGraph = (
  graph: CandidateGraph,
): readonly Path[] =>
  (graph.grips[0] ?? [])
    .flatMap((_, start) => {
      const path = bestPath(graph, start);
      return path ? [path] : [];
    })
    .sort(comparePaths);
