import type { ReactNode } from "react";
import "./progressionExplorer.scss";

export default function ExplorerLayout({ children }: { children: ReactNode }) {
  return <div className="progressionExplorer">{children}</div>;
}
