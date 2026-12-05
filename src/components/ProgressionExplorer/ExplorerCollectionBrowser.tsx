"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  type BrowseFilters,
  type ExplorerListEntry,
  filterExplorerEntries,
  parseExplorerBrowseFilters,
  prepareExplorerSearch,
  serializeExplorerBrowseFilters,
} from "@/features/progression-explorer/browsing";

const unique = (values: readonly string[]) =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b));
const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const extraFacets = [
  ["genre", "Genre or style"],
  ["mood", "Mood"],
  ["framework", "Framework"],
  ["chords", "Chord count"],
] as const;

export default function ExplorerCollectionBrowser({
  entries,
}: {
  entries: readonly ExplorerListEntry[];
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = params.toString();
  const current = parseExplorerBrowseFilters(params);
  const [search, setSearch] = useState(current.q ?? "");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).toString() === urlQuery) {
      setSearch(current.q ?? "");
    }
  }, [current.q, urlQuery]);

  const facets = useMemo(
    () => ({
      difficulty: ["beginner", "intermediate", "advanced"].filter(
        (difficulty) =>
          entries.some((entry) => entry.difficulty === difficulty),
      ),
      genre: unique(entries.flatMap((entry) => entry.genre)),
      mood: unique(entries.flatMap((entry) => entry.mood)),
      framework: unique(entries.map((entry) => entry.framework)),
      chords: unique(entries.map((entry) => String(entry.chords))),
    }),
    [entries],
  );

  // Unknown facet values have the same effect as omitted values.
  for (const name of Object.keys(facets) as (keyof typeof facets)[]) {
    const value = current[name];
    if (value && !facets[name].includes(value)) delete current[name];
  }

  const filters = { ...current, q: search.trim() };
  const query = serializeExplorerBrowseFilters(filters);
  const index = useMemo(() => entries.map(prepareExplorerSearch), [entries]);
  const visible = filterExplorerEntries(index, filters);
  const updateUrl = (change: BrowseFilters) => {
    const current = parseExplorerBrowseFilters(
      new URLSearchParams(window.location.search),
    );
    const next = serializeExplorerBrowseFilters({ ...current, ...change });
    if (next !== new URLSearchParams(window.location.search).toString()) {
      window.history.replaceState(
        null,
        "",
        next ? `${pathname}?${next}` : pathname,
      );
    }
  };
  const clear = () => {
    setSearch("");
    window.history.replaceState(null, "", pathname);
  };
  const select = (name: keyof typeof facets, title: string) => (
    <label key={name}>
      {title}
      <select
        value={filters[name] ?? ""}
        onChange={(event) => updateUrl({ [name]: event.target.value })}
      >
        <option value="">Any</option>
        {facets[name].map((value) => (
          <option key={value} value={value}>
            {label(value)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <div className="progressionExplorer__browse">
        <label>
          Search progressions
          <input
            maxLength={120}
            onChange={(event) => {
              setSearch(event.target.value);
              updateUrl({ q: event.target.value.trim() });
            }}
            placeholder="Name, chord sequence, or style"
            type="search"
            value={search}
          />
        </label>
        {select("difficulty", "Difficulty")}
        <details
          open={
            extraFacets.some(([name]) => Boolean(filters[name])) || undefined
          }
        >
          <summary>More filters</summary>
          <div className="progressionExplorer__facets">
            {extraFacets.map(([name, title]) => select(name, title))}
          </div>
        </details>
      </div>
      <div className="progressionExplorer__browseStatus">
        <p aria-live="polite">
          {visible.length} of {entries.length} progressions
        </p>
        {query && (
          <button onClick={clear} type="button">
            Clear filters
          </button>
        )}
      </div>
      {visible.length > 0 ? (
        <ol className="progressionExplorer__entries" aria-label="Progressions">
          {visible.map((entry) => (
            <li key={entry.id}>
              <article>
                <div className="progressionExplorer__entryHeading">
                  <h2>
                    <Link
                      href={
                        query
                          ? `${entry.href}?${new URLSearchParams({ from: query })}`
                          : entry.href
                      }
                      prefetch={false}
                    >
                      {entry.title}
                    </Link>
                  </h2>
                  <p className="progressionExplorer__meta">
                    {entry.difficulty && (
                      <span className="progressionExplorer__difficulty">
                        {entry.difficulty} ·{" "}
                      </span>
                    )}
                    {entry.framework}
                  </p>
                </div>
                <p className="progressionExplorer__formula">{entry.formula}</p>
                <p>{entry.explanation}</p>
              </article>
            </li>
          ))}
        </ol>
      ) : (
        <p>Nothing matches these filters.</p>
      )}
    </>
  );
}
