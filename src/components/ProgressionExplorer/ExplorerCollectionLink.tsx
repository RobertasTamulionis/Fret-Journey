"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { explorerReturnQuery } from "@/features/progression-explorer/browsing";

export default function ExplorerCollectionLink({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  const query = explorerReturnQuery(useSearchParams());
  return <Link href={query ? `${href}?${query}` : href}>{title}</Link>;
}
