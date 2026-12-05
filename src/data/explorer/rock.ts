import { authorProgressions } from "./authoring";

export const rockProgressions = [
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "natural-minor",
      difficulty: "beginner",
      genre: "punk",
      mood: "driving",
    },
    `
    punk-relative-run | Three Power Chords to the Relative * | I5 bVI5 bIII5 | The last root leaps into the tonic at the seam; the grips contain roots and fifths.
    punk-subdominant | Minor-Side Power Plagal | I5 bIII5 IV5 I5 | Flat III climbs to IV before a drop back to the tonic.
    punk-dominant-question | Minor Power Half Close | I5 bVII5 bVI5 V5 | The bass line descends to the fifth and stops before resolving.
    punk-home-between | Tonic Between the Power Changes * | I5 IV5 I5 bVII5 | The tonic breaks up two moves in opposite directions.
    punk-long-rise | Power Chord Ascent from Flat Three | bIII5 IV5 V5 bVI5 bVII5 I5 | The main roots step up to the minor center without specifying thirds.
    punk-rising-arch | Four Up, Two Down in Fifths | I5 bIII5 IV5 bVI5 V5 IV5 I5 | An ascending opening is answered by a descent from flat VI.
    punk-double-answer | Relative and Plagal Power Answers * | I5 bIII5 bVII5 I5 bVI5 IV5 | Flat VII answers the first relative-major gesture; IV closes the second.
    power-break-on-five | Four to Five across the Tonic * | IV5 I5 V5 bVII5 | The tonic connects IV and V before flat VII climbs outward.
    punk-minor-chorus | Five-Root Aeolian Chorus * | I5 bVII5 bVI5 bIII5 IV5 | The broad major-side roots are followed by a plagal return.
    punk-power-dominant-pair | Minor Fifth and Fourth Power Chords * | I5 V5 IV5 | The roots step down from V through IV and return to tonic at each repeat.
    punk-upper-stop | Relative Power Half Close | bVI5 bIII5 IV5 V5 | A large opening fall gives way to an ascending pair that stops on degree five.
    single-power-bridge | The Fifth between Two Returns | I5 V5 I5 IV5 bVII5 I5 | The first phrase pulls back from V; the second returns by flat VII.
    power-three-on-flat-seven | Power Loop without the Fourth * | bVII5 bIII5 bVI5 I5 | A fifth-related opening gives way to flat VI and the tonic.
    minor-power-bass-shift | Fifth in the Bass before Flat Six | I5 bVI5/bIII bVII5 I5 | The flat-VI chord begins over its own fifth before the bass climbs home.
    power-relative-halfway | Relative Arrival before Power Close | I5 bVI5 bVII5 bIII5 V5 I5 | The relative third is a midway landing before a direct fifth-to-tonic close.
    power-one-backstep | Minor Power Neighbor Pair * | I5 bVII5 I5 bVI5 | The repeated tonic separates two descending roots.
    power-tonic-to-submediant | Two-Root Minor Power Loop * | I5 bVI5 | A minor-sixth rise alternates with its return, leaving the third unspecified.
    power-minor-turn-up | Low Minor Return from Flat Three | bIII5 bVII5 IV5 I5 | The relative major root moves through flat VII to IV for a plagal power close.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "major",
      category: "pop-rock-loop",
      difficulty: "beginner",
      genre: "classic rock",
      mood: "upbeat",
    },
    `
    rock-major-fifths | Major-Side Power Triangle * | I5 IV5 V5 | The standard three-root frame is played as fifths without thirds.
    rock-plagal-fifths | Plagal Power Descent | V5 IV5 I5 | A descending step follows the dominant before a drop home from IV. | hard rock
    rock-secondary-power | Major Power Loop through II * | I5 II5 IV5 V5 | The supertonic adds a climb without committing its chord to major or minor. | hard rock
    rock-power-open-fifth | Power Loop of Tonic and Fifth * | I5 V5 | Root and dominant alternate over the most compact two-chord frame.
    hard-rock-flat-seven | Borrowed Flat Seven in Power Chords * | I5 ~bVII5 IV5 | The flat-seven power grip gives a Mixolydian turn into IV. | hard rock
    rock-pop-power-arch | Relative Power Turn and Plagal Cadence | I5 VI5 IV5 I5 | The bass visits the relative minor root before a plagal return.
    rock-mixolydian-clearing | Major Tonic with Flat-Seven Answer * | I ~bVII IVa9 | The borrowed flat VII leads to an open added-ninth IV before the repeat.
    rock-major-bass-ledge | Rock Tonic Pedal with a Rise * | I IV/I IIm V | The initial held tonic gives way to the supertonic and dominant.
    rock-suspended-pair | Double Suspension with Major Release * | Is2 IVs2 I V | The suspended tonic and IV keep the thirds out until the phrase opens into major.
    rock-early-five | Split Dominant and Plagal Returns * | I V I IV ~bVII | The middle tonic divides an early dominant gesture from borrowed flat VII at the seam. | hard rock
    rock-flat-seven-origin | Flat-Seven Opening to Major Close | ~bVII IV I V I | Flat VII starts a plagal motion; V then confirms the major endpoint. | hard rock
    rock-major-add-nine-lift | Added Ninth–Relative Minor Rock Turn * | I IVa9 ii V | The extra note on IV stands out before the minor predominant enters.
    rock-offbeat-sus | Suspended Dominant before the Submediant * | I Vs4 vi IV | The dominant arrives without a third and slips into relative minor.
    power-major-climb | Tonic to Relative and Dominant Fifths * | I5 VI5 II5 V5 | After the drop to the relative root, fifth-related roots lead back toward the tonic.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "pop-rock-loop",
      difficulty: "intermediate",
      genre: "alternative rock",
      mood: "restless",
    },
    `
    alt-minor-major-turn | Parallel Major after Minor IV * | i iv ~I bVI | The major tonic answers the minor subdominant before the submediant darkens the loop. | grunge
    alt-major-side-two-tone | Relative Third, Borrowed Fourth * | i bIII ~IV bVI | Major IV raises the sixth before the original flat VI comes back.
    alt-tonic-sus-release | Suspended Minor Verse Turn * | Is2 i bVI IVm | The third of i emerges after a suspended opening; IVm returns toward home. | grunge
    alt-iv-over-tonic | Subdominant Pedal to Relative Power * | i iv/I bIII5 ~bII5 | The bass pedal yields to two power grips a whole step apart. | alternative metal
    alt-flattened-dominant | Flat Fifth before Minor Subdominant | i !bV iv i | A chromatic major chord a tritone away drops into the minor subdominant. | grunge
    alt-unison-contrast | Major and Minor above One Bass * | i ~I bVIIa9/I i | Tonic qualities trade places before the added ninth over a held bass gives way to i. | grunge
    alt-pressing-ninths | Added Ninth over a Dark Descent * | Ima9 bVII bVIa9 Vm | Both outer major/minor colors share added seconds before the minor dominant returns.
    alt-chromatic-third | Major Mediant Cut to Minor | i !III bIII i | The two mediant roots sit a semitone apart before the loop of minor thirds comes home.
    alt-half-step-chromatic | Down a Semitone into the Relative | i !III bIII iv i | The chromatic mediant slips onto the relative major before minor IV answers.
    alt-borrowed-flat-two | Flat Two against a Held Tonic | i ~bIIM7/I bVI i | The upper neighbor’s major seventh keeps the tonic in its chord-tone bass. | alternative metal
    alt-sus-submediant-drop | Suspended Submediant and Minor Tonic * | i bVIs2 bVII iv | The chord on flat VI drops its third before the roots return through iv.
    alt-sus-to-sharp-four | Rising Suspension to Chromatic Fourth | Is4 iv !#IV5 V5 i | The tritone power chord slides by semitone into the dominant grip. | alternative metal
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "phrygian",
      category: "modal",
      difficulty: "intermediate",
      genre: "heavy metal",
      mood: "dark",
    },
    `
    phrygian-fifths | Phrygian Power Neighbor * | I5 bII5 | The bottom notes step a semitone apart on the repeat.
    phrygian-relative-fifths | Phrygian Power Neighbor into the Relative * | I5 bII5 bIII5 | Two successive rises take the low roots away from the tonic.
    phrygian-plagal-power | Phrygian Plagal Power Turn * | I5 bII5 IV5 | The half-step root gesture opens into a plagal return.
    phrygian-dark-closing | Minor Flat-Two Close | bVIIm bII i | Flat VII and flat II share a chord tone before the tonic returns.
    phrygian-retrograde | Phrygian Descent into Minor | bIII bII i | A whole step and a half step bring the roots back to i.
    phrygian-darker-two | Phrygian Diminished Approach | i Vdim bII i | Scale degree five supports a diminished triad, leading through flat II.
    phrygian-tonic-reserve | Flat Three at the Repeat * | i bII i bIII | The tonic answers flat II, while its relative major supplies a separate return.
    phrygian-folded-rise | Two Ways to Flat Two * | i iv bIII bII | The descent from IV to flat II sets up a close half step at the loop seam.
    phrygian-power-antiphon | Alternating Low Power Anchors * | I5 bII5 I5 bVII5 | The lower and upper neighbors address the same recurring power grip.
    phrygian-power-thrash | Phrygian Power Descent from the Fourth | IV5 bIII5 bII5 I5 | Adjacent roots fall stepwise into a tight half-step ending.
    phrygian-fifth-color | Phrygian Diminished Fifth under the Tonic | i/V Vdim bII i | The bass stays on V for two chords before the last flat-II to i motion.
    phrygian-sus-drop | Suspended Flat Two in Phrygian * | i bIIs2 IVm | The lowered second keeps its root and fifth while trading its third for a second.
    phrygian-diminished-turn | Diminished Chord before Phrygian IV * | i bII Vdim iv | The diminished fifth from V points into the minor subdominant.
    phrygian-flat-six-bass | Flat Six Bass under Phrygian IV | i bVI iv/bVI bII i | The flat-six bass persists through iv, then the cadence approaches by half step.
    phrygian-power-tritone | Tritone Cut in a Phrygian Power Phrase | I5 bII5 !bV5 IV5 I5 | A tritone leap gives way to a semitone fall into IV.
    phrygian-with-dominant-borrow | Phrygian Neighbor and Major V | i bII ~V7/VII i | Major V borrows the leading tone to close a phrase that started with flat II.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "phrygian-dominant",
      category: "phrygian-dominant",
      difficulty: "intermediate",
      genre: "melodic metal",
      mood: "dramatic",
    },
    `
    phrygian-major-tonic-fifth | Major Tonic and Diminished Fifth * | I Vdim | The third of the tonic and the flat two of the diminished triad distinguish the two poles.
    phrygian-suspended-major-home | Flat Two through a Suspended Major Tonic | bII Is4 I | The half-step root motion lands first on a suspension, then opens into major.
    phrygian-dominant-wide-four | Floating Minor Fourth in Phrygian Dominant * | I iv bVIaug bII | The augmented flat VI holds the tonic third before the upper-neighbor major chord.
    phrygian-dominant-double-approach | Diminished Fifth and Upper Neighbor Close | Vdim I bII I | Two different approaches bracket separate tonic arrivals.
    phrygian-dominant-pedal-third | Major Third Bass in Phrygian Dominant | I/III IIIdim iv bII I | The bass initially holds the tonic third through a new chord.
    phrygian-dominant-minor-four-bass | Chromatic Bass into the Upper Neighbor | iv/bVI bII/bII I | Minor IV starts with its third in the bass and the root then approaches tonic by half step.
    phrygian-dominant-open-relative | Major Tonic to Minor Flat Seven * | I bVIIm iv bII | Minor flat VII and iv darken the route to the recurring major tonic.
    phrygian-dominant-six-turn | Augmented Flat Six to Minor IV | bVIaug iv bII I | The augmented chord pivots through minor IV into the flattened-second cadence.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "pop-rock-loop",
      difficulty: "intermediate",
      genre: "thrash",
      mood: "aggressive",
    },
    `
    tritone-axis | Two-Root Tritone Power Loop * | I5 !bV5 | The two power-grip roots are a tritone apart. | alternative metal
    chromatic-low-ramp | Chromatic Power Ramp | I5 ~bII5 !II5 bIII5 IV5 | The low roots rise by semitone through flat III before the whole step into IV.
    chromatic-b5-fall | Chromatic Flat-Five Walkdown | V5 !bV5 IV5 !III5 bIII5 I5 | A descending line of chromatic power roots ends by dropping to the tonic.
    tritone-and-backstep | Tritone Turn with Plagal Release * | I5 !bV5 IV5 bIII5 bVII5 | The opening leap contrasts with the half-step drop to IV.
    parallel-fifths-recoil | Low Semitone Recoil * | I5 ~bII5 I5 !VII5 | Upper and lower chromatic neighbors alternate around the tonic. | modern metal
    power-rise-and-shatter | Major Third and Tritone Power Hinge * | I5 bIII5 !III5 !bV5 V5 | Semitone rises separate the wider movements through the mediant and tritone regions.
    power-tritone-answer | Tritone under a Minor Descent * | I5 bVII5 bVI5 !bV5 | A familiar descending minor bass bends toward the tritone before the repeat.
    power-tritone-cadence | Dominant Power Chord after the Tritone | I5 !bV5 V5 I5 | The chromatic raised approach to V makes the final fifth-to-tonic move more decisive.
    power-third-center | Power Thirds with a Chromatic Return | I5 bIII5 !III5 IV5 V5 I5 | A short semitone climb leads out of the third region to a direct close.
    metal-major-seventh-neighbor | Lower Chromatic Power Approach | I5 V5 bVI5 !VII5 I5 | The final chord begins one semitone below the tonic without adding a dominant third.
    chromatic-five-to-one | Chromatic Fifth-to-Fourth Power Motif * | V5 !bV5 IV5 I5 !VII5 | The three-note descent gives way to a tonic with a lower chromatic neighbor.
    tritone-flat-two-scaffold | Two Tritone Zones in Fifths * | I5 ~bII5 !bV5 V5 | A pair of semitone motions straddles the tritone distance between the tonic and flat V. | modern metal
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "harmonic-minor",
      category: "harmonic-minor",
      difficulty: "intermediate",
      genre: "melodic metal",
      mood: "dramatic",
    },
    `
    melodic-metal-augmented-turn | Augmented Mediant and Minor Anchor * | i bIIIaug bVI V | The raised seventh appears first in flat III augmented and returns in the major dominant.
    melodic-metal-minor-pendulum | Minor Tonic and Major Dominant * | i V | The contrast of minor tonic and major V carries the raised leading tone through the loop.
    melodic-metal-double-dominant | Major V Twice before the Minor Close | i V iv V i | The first dominant falls back toward iv; the second reaches the tonic.
    melodic-metal-neighbor-six | Neapolitan after an Augmented Departure | i bIIIaug ~bII V i | An augmented third-degree sonority gives way to flat II before the dominant. | cinematic metal
    metal-minor-passaggio | Leading Tone over a Held Dominant Bass | i/V VIIdim/II V i | The bass moves from the fifth to the diminished chord’s third before V arrives.
    metal-major-tonic-late | Final Major Tonic after a Minor Turn | i bVI iv V !I | The leading tone leads to the expected root, but the final chord has a major third. | cinematic metal
    metal-diminished-twin | Diminished Shapes around V | iidim V VIIdim i | Two different diminished chords approach and follow the major dominant.
    metal-minor-reactivation | Raised Leading Tone across Six Steps * | i iv bVI iidim V i | The diminished supertonic links flat VI to V; the last minor tonic completes the turn.
    melodic-metal-contrary-bass | Dominant Inversion between Minor Poles | i bVI V/VII iv/I i | Moving from the leading-tone bass to a tonic-pedal iv postpones the final resolution.
    melodic-metal-rough-seven | Major and Minor Dominants in One Turn | i ~v bVI V i | The same dominant root appears with a lowered third early and a leading tone near the close.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "pop-rock-loop",
      difficulty: "intermediate",
      genre: "metalcore",
      mood: "anthemic",
    },
    `
    metalcore-high-fifth | Minor and Power over the Fifth * | i/V bIII/V bVI IV5 | The opening chords share the low fifth before the broad submediant and power IV.
    metalcore-anthem-bridge | Minor Third to Borrowed Major IV * | i bVII ~IV bIII | Major IV brightens the back half before the relative-major return.
    metalcore-minor-add9-answer | Added Ninth with Aeolian Plagal Answer | Ima9 IV5 bVII5 iv i | Fifths mark the middle roots before the minor subdominant and tonic recover their thirds.
    metalcore-lower-neighbor-choir | Phrygian Neighbor between Aeolian Chords * | i bVI bVII ~bII | The final flat II shifts the loop from a wide departure to a half-step return.
    metalcore-power-to-minor | Aeolian Power Turn into Minor | I5 bVI5 bVII5 i iv i | The first three grips leave thirds open; the minor cadence supplies their tonal context.
    metalcore-contrast-two-beats | Power Approaches across Two Bass Anchors | I5 ~bII5:2 I5:2 bVI5 IV5 I5 | The brief neighbor returns to tonic before the larger plagal motion.
    metalcore-ninth-to-major | Ringing Relative Major and Borrowed Fourth * | i bIIIa9 ~IV bVII | An added ninth opens the relative major before the raised sixth in IV.
    metalcore-major-thread | Raised Third and Broad Flat Six | i ~I bVI bVII i | The open major tonic uses its raised third, then the natural minor context returns.
    metalcore-falling-anchor | Plagal Power Descent with Lower Neighbor | IV5 bIII5 I5 !VII5 I5 | The descent overshoots the tonic with a chromatic power grip before its return. | modern metal
    metalcore-tritone-break | Tritone between the Suspended and Minor Tonic | Is2 !bV5 IV5 i | A chromatic root separates the suspended tonic from the minor tonic at the close. | modern metal
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "dorian",
      category: "modal",
      difficulty: "intermediate",
      genre: "progressive metal",
      mood: "restless",
    },
    `
    progressive-dorian-dominant-six | Dorian Power Tonic and Major IV * | I5 IV7 bIII V5 | The seventh chord on IV sounds the natural sixth before the loop returns through V.
    progressive-dorian-arch | Dorian Minor Anchor and Natural-Sixth Bass | i ii7 IV/VI bVII I5 | The bass climbs from the subdominant's third by way of flat VII to tonic.
    progressive-dorian-six-loop | Half-Diminished Sixth in a Dorian Loop * | i VIm7b5 IV i | The mode's natural sixth becomes a root before the plagal turn.
    progressive-dorian-extended | Dorian Ninths to an Open Fifth * | Im9 IV9 V5 | The natural sixth in IV9 separates the extended minor tonic and bare fifth.
    progressive-dorian-tonic-pedal | Dorian IV over a Tonic Pedal * | i IV/I ii7 bVII | A tonic pedal supports IV before the roots lead away through two different neighbors.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "cinematic",
      difficulty: "intermediate",
      genre: "atmospheric metal",
      mood: "atmospheric",
    },
    `
    atmospheric-shared-tonic | Suspended Frame over a Tonic Pedal * | Is4 iv/I bVIa9/I i | The tonic remains under the changing upper harmony throughout.
    atmospheric-relative-lid | Added Ninth above a Descending Bass | bIIIa9 bVII/II i/bIII bVI iv i | An inverted flat VII temporarily drops the bass a semitone below the relative root.
    atmospheric-heavy-clear | Minor Eleventh over a Wide Minor Turn * | Im11 bVIa9 bVII i | Extended upper tones pass into simpler grips before the recurring minor tonic.
    atmospheric-bright-fourth | Major Fourth Goes Minor | i ~IV iv bVI i | The raised sixth in the major IV folds down to its minor form.
    atmospheric-major-chromatic-center | Major Mediant between Minor Anchors | i !III iv bVI i | The chromatic mediant offers a sharp contrast against the two minor chords that surround it. | cinematic metal
  `,
  ),
];
