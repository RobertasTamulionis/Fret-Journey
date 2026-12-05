import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExplorerBreadcrumbs from "@/components/ProgressionExplorer/ExplorerBreadcrumbs";
import ExplorerCollectionBrowser from "@/components/ProgressionExplorer/ExplorerCollectionBrowser";
import { explorerCollections } from "@/features/progression-explorer/collections";
import {
  explorerProgressionPath,
  getExplorerCollection,
} from "@/features/progression-explorer/location";
import { deriveRomanNumeral } from "@/features/progressions";
import { theoryScaleDefinitions } from "@/helpers/musicTheory";

type Props = { params: Promise<{ collectionId: string }> };

export const generateStaticParams = () =>
  explorerCollections.map(({ id }) => ({ collectionId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = getExplorerCollection((await params).collectionId);
  return collection
    ? {
        title: `${collection.title} · Progression Explorer`,
        description: collection.description,
      }
    : { title: "Collection not found · Progression Explorer" };
}

export default async function ExplorerCollectionPage({ params }: Props) {
  const collection = getExplorerCollection((await params).collectionId);
  if (!collection) notFound();
  return (
    <>
      <ExplorerBreadcrumbs collection={collection} />
      <header className="progressionExplorer__intro">
        <p className="progressionExplorer__meta">
          <span className="progressionExplorer__difficulty">
            {collection.difficulty}
          </span>
          {" · "}
          {collection.characteristics.join(" · ")}
        </p>
        <h1 className="progressionExplorer__title">{collection.title}</h1>
        <p>{collection.description}</p>
        <p className="progressionExplorer__objective">{collection.objective}</p>
      </header>
      <Suspense fallback={<output>Loading collection…</output>}>
        <ExplorerCollectionBrowser
          entries={collection.entries.map(({ explanation, progression }) => ({
            id: progression.id,
            href: explorerProgressionPath(collection.id, progression.id),
            title: progression.title,
            explanation,
            formula: progression.steps
              .map(({ chord }) => deriveRomanNumeral(chord))
              .join(" – "),
            difficulty: progression.difficulty,
            genre: progression.styleTags,
            mood: progression.moodTags,
            framework: theoryScaleDefinitions[progression.tonalFramework].label,
            chords: progression.steps.length,
          }))}
        />
      </Suspense>
    </>
  );
}
