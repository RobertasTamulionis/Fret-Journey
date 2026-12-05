import {
  compareHarmonyToScale,
  deriveRomanNumeral,
  getChordFormula,
  type ResolvedChord,
  spellChordFormulaTones,
} from "@/features/progressions";
import { formatNoteName } from "@/helpers/musicTheory";
import type { ScaleName, TonicName } from "@/helpers/typesHelpers";

export const reduceChordToPower = (
  chord: ResolvedChord,
  tonic: TonicName,
  scale: ScaleName,
): ResolvedChord | undefined => {
  if (chord.formula.id === "power5") return chord;

  const formula = getChordFormula("power5");
  const tones = spellChordFormulaTones(chord.root, formula);
  // Never introduce a perfect fifth into an altered fifth chord.
  if (
    !tones.every(({ pitchClass }) => chord.pitchClasses.includes(pitchClass)) ||
    (chord.bass &&
      !tones.some(({ pitchClass }) => pitchClass === chord.bass?.pitchClass))
  ) {
    return undefined;
  }
  const harmonicScope = compareHarmonyToScale([{ tones }], tonic, scale)
    .containsAllChordTones
    ? "diatonic"
    : "chromatic";
  const source = {
    root: chord.source.root,
    bass: chord.source.bass,
    formulaId: formula.id,
    harmonicScope,
  } as const;
  const name = `${formatNoteName(chord.root.name)}${formula.suffix}`;
  return {
    root: chord.root,
    bass: chord.bass,
    formula,
    harmonicScope,
    name: chord.bass ? `${name}/${formatNoteName(chord.bass.name)}` : name,
    pitchClasses: tones.map(({ pitchClass }) => pitchClass),
    romanNumeral: deriveRomanNumeral(source),
    source,
    tones,
  };
};
