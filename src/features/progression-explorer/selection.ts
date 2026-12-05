import {
  type ArrangementPolicyId,
  arrangementPolicies,
} from "@/features/progression-arrangements";
import { isTonicName } from "@/features/progressions";
import type { TonicName } from "@/helpers/typesHelpers";

export const explorerAlternativeLimit = 4;
export type ExplorerSelection = Readonly<{
  key: TonicName;
  style: ArrangementPolicyId;
  /** One-based ordinal in the engine's deterministic result order. */
  alternative: number;
}>;

export const parseExplorerSelection = (
  params: Pick<URLSearchParams, "getAll">,
  fallbackKey: TonicName,
): ExplorerSelection => {
  const single = (name: string) => {
    const values = params.getAll(name);
    return values.length === 1 ? values[0] : undefined;
  };
  const key = single("key");
  const style = single("style");
  const alternative = single("alt");
  return {
    key: isTonicName(key) ? key : fallbackKey,
    style:
      style && Object.hasOwn(arrangementPolicies, style)
        ? (style as ArrangementPolicyId)
        : "smooth-voice-leading",
    alternative:
      alternative && /^[1-4]$/.test(alternative) ? Number(alternative) : 1,
  };
};

export const serializeExplorerSelection = ({
  key,
  style,
  alternative,
}: ExplorerSelection) =>
  new URLSearchParams({ key, style, alt: String(alternative) }).toString();

export const reconcileExplorerAlternative = (
  requested: number,
  count: number,
) => {
  const available = count > 0 && requested <= count;
  return {
    index: count === 0 ? null : available ? requested - 1 : 0,
    fellBack: count > 0 && !available,
  };
};

export const explorerRequestIdentity = (
  progressionId: string,
  { key, style }: Pick<ExplorerSelection, "key" | "style">,
  scale: string,
  guitarFingerprint: string,
) => JSON.stringify([progressionId, key, style, scale, guitarFingerprint]);

export const getCurrentExplorerResult = <Result>(
  requestIdentity: string,
  completed: { identity: string; result: Result } | null,
): Result | null =>
  completed?.identity === requestIdentity ? completed.result : null;
