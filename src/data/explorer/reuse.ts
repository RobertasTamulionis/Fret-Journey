import type {
  ProgressionCategory,
  ProgressionTemplate,
} from "@/features/progressions/types";

export type ExplorerCollectionId =
  | "classics"
  | "minor-emotional"
  | "rock-metal"
  | "advanced-harmony";

const byCategory = {
  "major-diatonic": "classics",
  "natural-minor": "minor-emotional",
  "harmonic-minor": "minor-emotional",
  "phrygian-dominant": "rock-metal",
  blues: "classics",
  "pop-rock-loop": "classics",
  cadence: "classics",
  "circle-progression": "advanced-harmony",
  "jazz-turnaround": "advanced-harmony",
  modal: "rock-metal",
  "borrowed-chord": "rock-metal",
  "secondary-dominant": "advanced-harmony",
  "chromatic-mediant": "advanced-harmony",
  "gospel-rnb": "advanced-harmony",
  cinematic: "minor-emotional",
} as const satisfies Record<ProgressionCategory, ExplorerCollectionId>;

// The legacy catalog keeps these rhythmic alternatives and partial cells.
// Explorer favors the complete cadences and more clearly differentiated turns.
export const explorerLegacyExclusions = {
  "short-rhythm-turnaround": "Rhythmic form of Two Five of Two.",
  "relative-minor-two-five": "Rhythmic form of Circle Six Two Five One.",
  "circle-four-seven-three-six": "Interior cell in longer circle routes.",
  "circle-seven-three-six-two": "Interior cell in longer circle routes.",
  "circle-one-four-seven-three": "Opening segment of the complete circle.",
  "circle-four-seven-three-six-two": "Longer cut of the same interior cell.",
  "circle-seven-three-six-two-five":
    "Shares its route with the complete circle.",
  "circle-two-five-one-four-seven-three":
    "Continues a published circle fragment without a new close.",
  "five-event-blues-frame":
    "Shares the quick-change frame with the resolved longer example.",
  "blues-backcycle":
    "Shares the walk-back shape with the resolved slow-change example.",
  "blues-double-home": "Adds a return to the compact blues map.",
  "phrygian-augmented-fall":
    "Similar augmented color and tonic anchor in stronger neighbor examples.",
  "major-six-subdominant":
    "The major-six slide provides a clearer contrasting chromatic use.",
  "flat-six-major-three-return":
    "Closely mirrors the retained chromatic-mediant arc in reverse.",
  "applied-two-five-chain":
    "The dominant ladder shows both of these redirects in a fuller context.",
} as const;

const exceptions: Readonly<Partial<Record<string, ExplorerCollectionId>>> = {
  "minor-plagal-cadence": "minor-emotional",
  "minor-authentic-cadence": "minor-emotional",
  "phrygian-half-step-cadence": "rock-metal",
  "dorian-one-four": "minor-emotional",
  "dorian-minor-seven-vamp": "minor-emotional",
  "dorian-sixth-color": "minor-emotional",
  "dorian-four-flat-three": "minor-emotional",
  "dorian-flat-seven-four": "minor-emotional",
  "phrygian-plagal-vamp": "minor-emotional",
  "suspended-rock-pendulum": "rock-metal",
  "rock-four-one-five": "rock-metal",
  "rock-supertonic-drive": "rock-metal",
  "dominant-sus-release-loop": "rock-metal",
  "double-suspension-chorus": "rock-metal",
  "flat-six-minor-four": "minor-emotional",
  "borrowed-four-authentic-close": "classics",
  "subdominant-minor-fold": "classics",
  "major-minor-plagal-shade": "classics",
  "major-three-flat-six": "minor-emotional",
  "flat-three-flat-six": "minor-emotional",
  "extended-mediant-panorama": "minor-emotional",
  "five-of-five-cadence": "classics",
  "five-of-four-plagal": "classics",
  "five-of-three-chain": "classics",
  "sixth-tone-turnaround": "classics",
  "added-nine-minor-plagal": "classics",
  "first-inversion-amen": "classics",
  "gospel-minor-plagal": "classics",
  "backdoor-major-seven": "classics",
  "warm-one-six-two-five": "classics",
};

export const legacyExplorerCollection = ({
  slug,
  category,
}: Pick<ProgressionTemplate, "slug" | "category">):
  | ExplorerCollectionId
  | undefined =>
  Object.hasOwn(explorerLegacyExclusions, slug)
    ? undefined
    : (exceptions[slug] ?? byCategory[category]);
