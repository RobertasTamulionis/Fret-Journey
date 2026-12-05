import type { VoicingFamily } from "./policies";
import type { ChordVoicingRequest, PlayableVoicing } from "./types";

/** Undo the drop, then verify that the restored voice is second from the top. */
export const isDrop2PitchStructure = (pitches: readonly number[]): boolean => {
  if (
    pitches.length !== 4 ||
    new Set(pitches.map((pitch) => pitch % 12)).size !== 4
  )
    return false;
  const [bass, ...upper] = [...pitches].sort((a, b) => a - b);
  const restored = bass + 12;
  const close = [restored, ...upper].sort((a, b) => a - b);
  return close[2] === restored && close[3] - close[0] < 12;
};

export const classifyVoicingFamilies = (
  request: ChordVoicingRequest,
  voicing: PlayableVoicing,
  frettedSpan: number,
): VoicingFamily[] => {
  const sounding = voicing.strings.filter((state) => state.kind !== "muted");
  const hasOpen = sounding.some((state) => state.kind === "open");
  const contiguous = sounding.every(
    (state, i) => state.stringIndex === sounding[0].stringIndex + i,
  );
  const roles = request.tones.map((tone) => tone.role);
  const triad =
    roles.length === 3 && roles.includes("third") && roles.includes("fifth");
  const triadThird = request.tones.find((tone) => tone.role === "third");
  const triadFifth = request.tones.find((tone) => tone.role === "fifth");
  const normalTriad =
    triad &&
    triadThird &&
    triadFifth &&
    [3, 4].includes(
      (triadThird.pitchClass - request.rootPitchClass + 12) % 12,
    ) &&
    (triadFifth.pitchClass - request.rootPitchClass + 12) % 12 === 7;
  const midi = sounding.flatMap((state) =>
    state.midi === undefined ? [] : [state.midi],
  );
  const verified = midi.length === sounding.length;
  const completeness = voicing.omissions.length === 0;
  const threeVoiceTriad = triad && sounding.length === 3 && completeness;
  const families: VoicingFamily[] = [];
  if (
    normalTriad &&
    completeness &&
    hasOpen &&
    sounding.length >= 4 &&
    contiguous &&
    sounding.every((state) => state.fret <= 4)
  )
    families.push("traditional-open");
  if (completeness && !hasOpen && sounding.length >= 4 && contiguous)
    families.push("movable-full");
  if (voicing.barre?.length) families.push("barre");
  if (
    roles.length === 2 &&
    triadFifth &&
    (triadFifth.pitchClass - request.rootPitchClass + 12) % 12 === 7
  )
    families.push("power");
  if (threeVoiceTriad && contiguous && frettedSpan <= 3)
    families.push("compact-triad");
  if (triad && completeness && voicing.bass && voicing.bass.role !== "root")
    families.push("triad-inversion");
  if (threeVoiceTriad && verified && Math.max(...midi) - Math.min(...midi) > 12)
    families.push("spread-triad");
  if (
    roles.length === 4 &&
    roles.includes("third") &&
    roles.includes("fifth") &&
    roles.includes("seventh") &&
    completeness &&
    verified &&
    isDrop2PitchStructure(midi)
  )
    families.push("drop-2");
  if (
    sounding.some(
      ({ role }) =>
        role === "ninth" || role === "eleventh" || role === "thirteenth",
    )
  )
    families.push("extended");
  return families;
};
