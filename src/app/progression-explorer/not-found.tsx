import Link from "next/link";
import { explorerPath } from "@/features/progression-explorer/location";

export default function ExplorerNotFound() {
  return (
    <header className="progressionExplorer__intro">
      <h1 className="progressionExplorer__title">Explorer page not found</h1>
      <p>This collection or progression link could not be found.</p>
      <p>
        <Link href={explorerPath}>Browse progression collections</Link>
      </p>
    </header>
  );
}
