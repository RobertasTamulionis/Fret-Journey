const fields = [
  "q",
  "difficulty",
  "genre",
  "mood",
  "framework",
  "chords",
] as const;
type BrowseField = (typeof fields)[number];
export type BrowseFilters = Partial<Record<BrowseField, string>>;
export type ExplorerListEntry = {
  id: string;
  href: string;
  title: string;
  explanation: string;
  formula: string;
  difficulty?: string;
  genre: readonly string[];
  mood: readonly string[];
  framework: string;
  chords: number;
};

type Params = Pick<URLSearchParams, "getAll">;

export const parseExplorerBrowseFilters = (params: Params): BrowseFilters => {
  const filters: BrowseFilters = {};
  for (const field of fields) {
    const values = params.getAll(field);
    if (values.length !== 1) continue;
    const value = values[0].trim().slice(0, 120);
    if (!value) continue;
    if (field === "chords" && !/^[2-8]$/.test(value)) continue;
    if (
      field === "difficulty" &&
      !["beginner", "intermediate", "advanced"].includes(value)
    )
      continue;
    filters[field] = value;
  }
  return filters;
};

export const serializeExplorerBrowseFilters = (filters: BrowseFilters) => {
  const params = new URLSearchParams();
  for (const field of fields) {
    const value = filters[field];
    if (value) params.set(field, value);
  }
  return params.toString();
};

export const explorerReturnQuery = (params: Params): string => {
  const [query, ...duplicates] = params.getAll("from");
  if (!query || duplicates.length || query.length > 800) return "";
  return serializeExplorerBrowseFilters(
    parseExplorerBrowseFilters(new URLSearchParams(query)),
  );
};

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("♭", "b")
    .replaceAll("♯", "#")
    .replace(/[–—]/g, " ");

export const prepareExplorerSearch = (entry: ExplorerListEntry) => ({
  entry,
  text: normalize(
    [
      entry.title,
      entry.formula,
      entry.explanation,
      entry.framework,
      ...entry.genre,
      ...entry.mood,
    ].join(" "),
  ),
});

export const filterExplorerEntries = (
  entries: readonly ReturnType<typeof prepareExplorerSearch>[],
  filters: BrowseFilters,
): ExplorerListEntry[] => {
  const terms = normalize(filters.q ?? "")
    .split(/\s+/)
    .filter(Boolean);
  return entries
    .filter(
      ({ entry, text }) =>
        (!filters.difficulty || entry.difficulty === filters.difficulty) &&
        (!filters.genre || entry.genre.includes(filters.genre)) &&
        (!filters.mood || entry.mood.includes(filters.mood)) &&
        (!filters.framework || entry.framework === filters.framework) &&
        (!filters.chords || entry.chords === Number(filters.chords)) &&
        terms.every((term) => text.includes(term)),
    )
    .map(({ entry }) => entry);
};
