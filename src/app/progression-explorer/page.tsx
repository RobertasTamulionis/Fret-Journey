import type { Metadata } from "next";
import Link from "next/link";
import { explorerCollections } from "@/features/progression-explorer/collections";
import { explorerCollectionPath } from "@/features/progression-explorer/location";
import { getHarmonicSequenceIdentity } from "@/features/progressions";

export const metadata: Metadata = {
  title: "Progression Explorer · Fret Journey",
  description:
    "Explore guitar harmony through themed collections and playable arrangements.",
};

export default function ProgressionExplorerPage() {
  const entries = explorerCollections.flatMap(
    (collection) => collection.entries,
  );
  const sequences = new Set(
    entries.map(({ progression }) => getHarmonicSequenceIdentity(progression)),
  ).size;
  return (
    <>
      <header className="progressionExplorer__intro">
        <h1 className="progressionExplorer__title">Progression Explorer</h1>
        <p>
          Pick a collection, find the chord shapes for your guitar, and hear how
          the progression fits together.
        </p>
        <p className="progressionExplorer__meta">
          {entries.length} collection entries · {sequences} distinct harmonic
          sequences
        </p>
      </header>

      <div className="progressionExplorer__grid">
        {explorerCollections.map((collection) => (
          <article
            className="progressionExplorer__collection"
            key={collection.id}
          >
            <p className="progressionExplorer__meta">
              <span className="progressionExplorer__difficulty">
                {collection.difficulty}
              </span>
              {" · "}
              {collection.entries.length}{" "}
              {collection.entries.length === 1 ? "progression" : "progressions"}
            </p>
            <h2>
              <Link href={explorerCollectionPath(collection.id)}>
                {collection.title}
              </Link>
            </h2>
            <p>{collection.description}</p>
            <p className="progressionExplorer__objective">
              {collection.objective}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
