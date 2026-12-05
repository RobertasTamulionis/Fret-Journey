import { explorerOriginals } from "@/data/explorer";
import {
  type ExplorerCollectionId,
  legacyExplorerCollection,
} from "@/data/explorer/reuse";
import { progressionCatalog } from "@/data/progressionCatalog";
import type { ProgressionDifficulty } from "@/features/progressions";

export type ExplorerCollectionEntry = {
  readonly progressionId: string;
  readonly explanation: string;
};

export type ExplorerCollection = {
  readonly id: ExplorerCollectionId;
  readonly order: number;
  readonly title: string;
  readonly description: string;
  readonly objective: string;
  readonly difficulty: ProgressionDifficulty;
  readonly characteristics: readonly string[];
  readonly entries: readonly ExplorerCollectionEntry[];
};

const collections: readonly ExplorerCollection[] = [
  {
    id: "classics",
    order: 10,
    title: "The Classics",
    description:
      "Recognize familiar patterns that turn up in pop songs and simple cadences.",
    objective: "Hear how different chords lead back to the tonic.",
    difficulty: "beginner",
    characteristics: ["Major key", "Cadences"],
    entries: [
      {
        progressionId: "progression-axis-four",
        explanation:
          "Listen to how IV leads back into I when the loop repeats.",
      },
      {
        progressionId: "progression-perfect-authentic-cadence",
        explanation:
          "Compare the direct pull of V to I with the end of the Axis Four loop.",
      },
    ],
  },
  {
    id: "minor-emotional",
    order: 20,
    title: "Minor & Emotional",
    description:
      "Explore the contrast between a minor tonic and the major chords around it.",
    objective: "Follow the root movement and listen for the return to minor.",
    difficulty: "beginner",
    characteristics: ["Natural minor", "Descending roots"],
    entries: [
      {
        progressionId: "progression-aeolian-descent",
        explanation: "Listen for the minor tonic after the three major chords.",
      },
      {
        progressionId: "progression-minor-backstep",
        explanation:
          "Follow the descent from i through ♭VII and ♭VI, then listen as ♭VII returns.",
      },
    ],
  },
  {
    id: "rock-metal",
    order: 30,
    title: "Rock & Metal",
    description:
      "Explore the harmony behind rock loops and riffs built around a tight tonal center.",
    objective:
      "Compare a broad four-chord loop with a half-step move around the tonic.",
    difficulty: "intermediate",
    characteristics: ["Rock loops", "Phrygian dominant"],
    entries: [
      {
        progressionId: "progression-axis-four",
        explanation:
          "Hear how the same four chords can anchor a repeated rock section.",
      },
      {
        progressionId: "progression-phrygian-neighbor",
        explanation: "Listen for the half-step between the tonic and ♭II.",
      },
    ],
  },
  {
    id: "advanced-harmony",
    order: 40,
    title: "Advanced Harmony",
    description:
      "Hear how applied dominants and seventh chords make a chord change feel like a short departure.",
    objective:
      "Identify where an applied dominant resolves before the progression returns home.",
    difficulty: "advanced",
    characteristics: ["Applied dominants", "Seventh chords"],
    entries: [
      {
        progressionId: "progression-two-five-of-two",
        explanation:
          "Listen for V7/ii resolving to ii before the home-key ii–V–I cadence.",
      },
    ],
  },
];

const progressionById = new Map(
  progressionCatalog.map((progression) => [progression.id, progression]),
);

export const explorerCollections = [...collections]
  .sort((a, b) => a.order - b.order)
  .map((collection) => {
    const featured = collection.entries.map((entry) => {
      const progression = progressionById.get(entry.progressionId);
      if (!progression)
        throw new Error(`Unknown Explorer progression: ${entry.progressionId}`);
      return {
        ...entry,
        progression,
        primary: legacyExplorerCollection(progression) === collection.id,
      };
    });
    const featuredIds = new Set(
      featured.map(({ progressionId }) => progressionId),
    );
    const primary = (progression: (typeof progressionCatalog)[number]) => ({
      progression,
      explanation: progression.explanation,
      progressionId: progression.id,
      primary: true,
    });
    const reused = progressionCatalog
      .filter(
        (p) =>
          legacyExplorerCollection(p) === collection.id &&
          !featuredIds.has(p.id),
      )
      .map(primary);
    return {
      ...collection,
      entries: [
        ...featured,
        ...reused,
        ...explorerOriginals[collection.id].map(primary),
      ],
    };
  });
