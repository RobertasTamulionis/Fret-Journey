import Link from "next/link";
import { Suspense } from "react";
import {
  explorerCollectionPath,
  explorerPath,
} from "@/features/progression-explorer/location";
import ExplorerCollectionLink from "./ExplorerCollectionLink";

export default function ExplorerBreadcrumbs({
  collection,
  progressionTitle,
}: {
  collection: { id: string; title: string };
  progressionTitle?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="progressionExplorer__breadcrumbs">
      <ol>
        <li>
          <Link href={explorerPath}>Progression Explorer</Link>
        </li>
        {progressionTitle ? (
          <>
            <li>
              <Suspense
                fallback={
                  <Link href={explorerCollectionPath(collection.id)}>
                    {collection.title}
                  </Link>
                }
              >
                <ExplorerCollectionLink
                  href={explorerCollectionPath(collection.id)}
                  title={collection.title}
                />
              </Suspense>
            </li>
            <li aria-current="page">{progressionTitle}</li>
          </>
        ) : (
          <li aria-current="page">{collection.title}</li>
        )}
      </ol>
    </nav>
  );
}
