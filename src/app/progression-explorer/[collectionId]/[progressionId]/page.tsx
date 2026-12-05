import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExplorerBreadcrumbs from "@/components/ProgressionExplorer/ExplorerBreadcrumbs";
import ExplorerWorkspace from "@/components/ProgressionExplorer/ExplorerWorkspace";
import {
  getExplorerCollection,
  getExplorerEntry,
} from "@/features/progression-explorer/location";

type Props = {
  params: Promise<{ collectionId: string; progressionId: string }>;
};

export const generateStaticParams = ({
  params,
}: {
  params: { collectionId: string };
}) =>
  getExplorerCollection(params.collectionId)?.entries.map(
    ({ progressionId }) => ({ progressionId }),
  ) ?? [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collectionId, progressionId } = await params;
  const result = getExplorerEntry(collectionId, progressionId);
  return result
    ? {
        title: `${result.entry.progression.title} · ${result.collection.title}`,
        description: result.entry.explanation,
      }
    : { title: "Progression not found · Progression Explorer" };
}

export default async function ExplorerProgressionPage({ params }: Props) {
  const { collectionId, progressionId } = await params;
  const result = getExplorerEntry(collectionId, progressionId);
  if (!result) notFound();
  const { collection, entry } = result;

  return (
    <>
      <ExplorerBreadcrumbs
        collection={collection}
        progressionTitle={entry.progression.title}
      />
      <header className="progressionExplorer__intro progressionExplorer__intro--workspace">
        <h1 className="progressionExplorer__title">
          {entry.progression.title}
        </h1>
      </header>
      <Suspense fallback={<output>Loading progression settings…</output>}>
        <ExplorerWorkspace
          key={`${collectionId}/${progressionId}`}
          template={entry.progression}
        />
      </Suspense>
    </>
  );
}
