export const freezeOwned = <T>(value: T): T => {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeOwned(child);
    Object.freeze(value);
  }
  return value;
};

export const createBoundedCache = <T>(capacity: number, maximum: number) => {
  const limit = Number.isFinite(capacity)
    ? Math.max(0, Math.min(maximum, Math.trunc(capacity)))
    : 0;
  const entries = new Map<string, T>();
  return {
    get(key: string): T | undefined {
      const value = entries.get(key);
      if (value === undefined) return undefined;
      entries.delete(key);
      entries.set(key, value);
      return value;
    },
    set(key: string, value: T): void {
      if (limit === 0) return;
      entries.delete(key);
      entries.set(key, value);
      if (entries.size > limit) {
        for (const first of entries.keys()) {
          entries.delete(first);
          break;
        }
      }
    },
    clear: () => entries.clear(),
  };
};
