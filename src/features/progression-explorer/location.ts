import { explorerCollections } from "./collections";

export const explorerPath = "/progression-explorer";
export const explorerCollectionPath = (collectionId: string) =>
  `${explorerPath}/${collectionId}`;
export const explorerProgressionPath = (
  collectionId: string,
  progressionId: string,
) => `${explorerCollectionPath(collectionId)}/${progressionId}`;

export const getExplorerCollection = (id: string) =>
  explorerCollections.find((collection) => collection.id === id);

export const getExplorerEntry = (
  collectionId: string,
  progressionId: string,
) => {
  const collection = getExplorerCollection(collectionId);
  const entry = collection?.entries.find(
    (item) => item.progressionId === progressionId,
  );
  return collection && entry ? { collection, entry } : undefined;
};
