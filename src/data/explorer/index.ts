import type { ProgressionTemplate } from "@/features/progressions/types";
import { advancedProgressions } from "./advanced";
import { classicsProgressions } from "./classics";
import { minorProgressions } from "./minor";
import type { ExplorerCollectionId } from "./reuse";
import { rockProgressions } from "./rock";

// Explorer extends the shared model. Lab still imports its compact catalog.
export const explorerOriginals = {
  classics: classicsProgressions,
  "minor-emotional": minorProgressions,
  "rock-metal": rockProgressions,
  "advanced-harmony": advancedProgressions,
} satisfies Record<ExplorerCollectionId, readonly ProgressionTemplate[]>;
