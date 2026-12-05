import type { PlayableVoicing } from "./types";

type Finger = NonNullable<PlayableVoicing["fingers"]>[number]["finger"];
type Barre = NonNullable<PlayableVoicing["barre"]>[number];
type Frets = readonly (number | null)[];
type Assignment = {
  fingers: NonNullable<PlayableVoicing["fingers"]>;
  barre: NonNullable<PlayableVoicing["barre"]>;
};

export const getFrettedGeometry = (frets: Frets) => {
  const pressed = frets.filter(
    (fret): fret is number => fret !== null && fret > 0,
  );
  const firstFret = pressed.length > 0 ? Math.min(...pressed) : 0;
  const span = pressed.length > 0 ? Math.max(...pressed) - firstFret : 0;
  return { firstFret, span };
};

/** A conservative reach envelope. Open strings have no fretting cost. */
export const isFrettedGeometryFeasible = (
  frets: Frets,
  maxSpan: number,
): boolean => {
  if (
    frets.some((fret) => fret !== null && (!Number.isInteger(fret) || fret < 0))
  )
    return false;
  const { firstFret, span } = getFrettedGeometry(frets);
  return span <= Math.min(maxSpan, firstFret <= 3 ? 3 : 4);
};

export const isCompatibleBarre = (
  frets: Frets,
  { fret, fromStringIndex, toStringIndex }: Barre,
): boolean =>
  fret > 0 &&
  Number.isInteger(fret) &&
  Number.isInteger(fromStringIndex) &&
  Number.isInteger(toStringIndex) &&
  fromStringIndex >= 0 &&
  toStringIndex < frets.length &&
  fromStringIndex < toStringIndex &&
  frets[fromStringIndex] === fret &&
  frets[toStringIndex] === fret &&
  frets
    .slice(fromStringIndex, toStringIndex + 1)
    .every((soundingFret) => soundingFret !== null && soundingFret >= fret);

/** Search individual fingers and one lowest-fret index barre. */
export const findVoicingFingering = (
  frets: Frets,
  maxSpan: number,
  requireBarre = false,
): Assignment | undefined => {
  if (!isFrettedGeometryFeasible(frets, maxSpan)) return undefined;
  const pressed = frets
    .flatMap((fret, stringIndex) =>
      fret !== null && fret > 0 ? [{ fret, stringIndex }] : [],
    )
    .sort((a, b) => a.fret - b.fret || b.stringIndex - a.stringIndex);
  if (!requireBarre && pressed.length <= 4) {
    return {
      fingers: pressed.map(({ stringIndex }, i) => ({
        stringIndex,
        finger: (i + 1) as Finger,
      })),
      barre: [],
    };
  }
  const fret = pressed[0]?.fret;
  if (fret === undefined) return undefined;
  const anchors = pressed
    .filter((note) => note.fret === fret)
    .map((note) => note.stringIndex)
    .reverse();
  const candidates = anchors
    .flatMap((fromStringIndex, i) =>
      anchors.slice(i + 1).map((toStringIndex) => ({
        fret,
        fromStringIndex,
        toStringIndex,
        finger: 1 as const,
      })),
    )
    .sort(
      (a, b) =>
        a.toStringIndex -
          a.fromStringIndex -
          (b.toStringIndex - b.fromStringIndex) ||
        a.fromStringIndex - b.fromStringIndex,
    );
  for (const barre of candidates) {
    if (!isCompatibleBarre(frets, barre)) continue;
    const covered = (note: (typeof pressed)[number]) =>
      note.fret === fret &&
      note.stringIndex >= barre.fromStringIndex &&
      note.stringIndex <= barre.toStringIndex;
    if (pressed.filter((note) => !covered(note)).length > 3) continue;
    let nextFinger = 2;
    return {
      barre: [barre],
      fingers: pressed.map((note) => ({
        stringIndex: note.stringIndex,
        finger: covered(note) ? 1 : (nextFinger++ as Finger),
      })),
    };
  }
  return undefined;
};
