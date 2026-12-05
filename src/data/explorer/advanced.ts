import { authorProgressions } from "./authoring";

export const advancedProgressions = [
  ...authorProgressions(
    {
      tonalFramework: "major",
      category: "jazz-turnaround",
      difficulty: "advanced",
      genre: "jazz",
      mood: "fluid",
    },
    `
    jazz-nine-close | Ninth-Chord ii–V–I | IIm9 V9 IM9 | The ninths travel through the familiar minor-to-dominant-to-major cadence.
    jazz-eleven-to-thirteen | Eleventh to Thirteenth Cadence | IIm11 V13 IM7 | The predominant eleventh opens out into dominant thirteen before the tonic.
    jazz-b9-suspended | Suspended Dominant with Flat Nine | IIm7 V7s:2 !V7b9:2 IM9 | The suspension clears before a chromatic flat ninth tightens the final approach.
    jazz-sharp-nine-backdoor | Sharp Nine before the Relative Minor | IIm7 !V7#9 VIm7 IIm7 V7 IM7 | The altered dominant first diverts to vi; the plain dominant finally reaches I.
    jazz-sharp-eleven-authentic | Lydian-Dominant Color on V | IIm9 !V7#11 IM9 | The altered eleventh adds a chromatic neighbor during a familiar authentic cadence.
    jazz-flat-thirteen-authentic | Flat Thirteen Resolving to Tonic | IIm7 !V7b13 IM7 | The lowered thirteenth brings a chromatic upper note to the dominant.
    jazz-dominant-side-turn | Secondary Ninth toward II | IM7 V9>ii IIm7 V13 IM7 | A chromatic dominant ninth gives the supertonic its own local arrival.
    jazz-dominant-to-vi | Flat-Nine Dominant of the Relative | IM9 V7b9>vi VIm7 IIm7 V7 IM7 | Applied flat nine supplies the leading tone toward vi before the home cadence.
    jazz-extended-minor-path | Minor Eleventh into Major Ninth | VIm11 IIm9 V7 IM9 | Shared diatonic tones link two extended minor chords on the way home.
    jazz-two-applied-targets | Dominants of Three and Two | V7>iii IIIm7 V7>ii IIm7 !V7#11 IM9 | Two local arrivals lead to a chromatic dominant and a major ninth tonic.
    jazz-eleventh-suspension | Dominant Eleventh with a Delayed Resolution | IVM7 V11:2 V7:2 I6 | The eleventh on V carries the tonic pitch until the dominant resolves to a tonic sixth.
    jazz-major-extension-turn | Major Thirteenth with a Backcycle | IM13 V7>vi VIm7 IIm9 V13 | The last dominant points home while the tonic thirteenth appears at the start.
    jazz-relative-one-bass | Lowering the Bass through 7–6–5 | IM9 V7/VII VIm7/VI !V7b13 IM7 | The inversions create a stepwise descent into the altered dominant's root.
    jazz-minor-backdoor | Minor Subdominant Backdoor | IM7 ~IVm9 ~bVII9 IM9 | Parallel minor supplies iv and flat VII for the backdoor route into I.
    jazz-augmented-dominant | Augmented Dominant Triad Close | IIm7 !Vaug IM7 | The raised fifth in the augmented V intensifies the short approach to the tonic.
    jazz-tonic-leading-six | Leading-Tone Seventh toward vi | IM7 !#Vdim7 VIm7 IIm7 V7 IM7 | The diminished seventh sits a semitone below the relative minor and functions as its leading-tone chord.
    jazz-secondary-graded | Leading-Tone Seventh toward V | IM7 !#IVdim7 V7 IM7 | The diminished seventh's root rises by semitone to the dominant.
    jazz-passing-sharp-one | Passing Leading Tone toward ii | IM7 !#Idim7 IIm7 V7 IM7 | The chromatic diminished root lies midway between I and ii.
    jazz-ascending-bass-pairs | Major Bass Ascent with Passing Diminished | IM7 !#Idim7 IIm9 !bIIIdim7 IM7/III IVs2 | The bass rises by semitone through both diminished passing chords before IV.
    jazz-augmented-mediant | Augmented Mediant to Relative Minor | IM7 !IIIaug VIm7 IIm9 V7 IM7 | The augmented chord acts as a color-rich approach to vi.
    jazz-common-tone-anchor | Diminished Color above Tonic Bass | IM7 !Idim7 IM7/III IIm7 V7 IM7 | The diminished chord and initial major seventh share the tonic root.
    jazz-major-slash-side | Major Ninth and Borrowed Mediant Descent | IM9 ~bIIIM7 !II7 IIm7 V7 IM7 | The borrowed mediant falls to II, whose third lowers when it becomes ii.
    jazz-minor-subdominant-nines | Minor Subdominant Ninth to Tonic Sixth | IVM9 ~IVm9 I6 | Lowering the third of IV pivots from the major subdominant to the minor one.
    jazz-relative-color-loop | Relative Minor Ninth Turn * | IM9 VIm9 IIm9 !V7#9 | Three ninth sonorities lead to a chromatic dominant at the loop seam.
    jazz-four-as-tonic | Chromatic Dominant before Major-Ninth IV | IM7 V7b13>IV IVM9 IIm7 V7 IM7 | A local altered dominant resolves to IV before the standard ii–V–I close.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "harmonic-minor",
      category: "jazz-turnaround",
      difficulty: "advanced",
      genre: "jazz",
      mood: "tense",
    },
    `
    jazz-minor-flat-nine | Minor ii–V with a Flat Ninth | IIm7b5 V7b9 i | The half-diminished ii and flattened ninth give the minor cadence its color.
    jazz-harmonic-minor-leading | Diminished Leading-Tone Answer in Minor | IIm7b5 VIIdim7 i | The leading-tone diminished chord supplies the tension without using a dominant root.
    jazz-minor-bass-six-nine | Minor Cadence through Flat Six in Bass | IIm7b5/bVI V7b9 i | The first chord puts its diminished fifth in the bass for a semitone move to V.
    minor-dominant-added-thirteenth | Borrowed Dominant Thirteenth in Minor | IIm7b5 !V13 i | The major-mode thirteenth changes the dominant color before the minor resolution.
    jazz-borrowed-contrast | Minor Cadence with a Major Reply | IIm7b5 V7b9 i IIm7b5 V7 !IM7 | The second cadence answers the first with a major tonic seventh.
    jazz-minor-diminished-chain | Two Diminished Sonorities before V | i VIIdim7 IIm7b5 V7b9 i | The leading-tone and half-diminished chords hand off before the dominant flat nine.
    jazz-minor-applied-subdominant | Applied Dominant into Minor Predominant | i V7b9>iv iv IIm7b5 V7 i | The flat-nine applied dominant briefly resolves into iv; the main cadence follows.
    jazz-minor-augmented-dominant | Augmented Dominant and Minor Cadence | IIm7b5 Vaug V7b9 i | An augmented fifth precedes the flat-ninth dominant and releases to minor.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "lydian",
      category: "modal",
      difficulty: "advanced",
      genre: "jazz",
      mood: "luminous",
    },
    `
    lydian-tonic-sus-bass | Lydian Ninth Pedal * | IM9 II7/I IM7 | The second-degree dominant keeps the tonic below it and introduces the Lydian sharp fourth.
    lydian-four-two-pivot | Lydian Raised Fourth to II | IM7 #IVm7b5 II7 IM9 | The raised fourth is first a root and then the third of the supertonic dominant.
    lydian-suspension-trade | Lydian Bass Neighbor around the Fifth * | IM7/V IIa9/VI VM7 | The bass rises one step under the added-ninth II and returns to degree five for VM7.
    lydian-major-overlap | Lydian Triads with a Ninth-Color Return * | IM7 ~IIm7:2 II7:2 VM9 | The major supertonic arrives when the chromatically lowered third of ii rises.
    lydian-three-field | Lydian Minor Colors * | IM9 IIIm7 VIm7 II7 | Two minor sevenths lead back by II7 without a conventional V–I.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "mixolydian",
      category: "modal",
      difficulty: "advanced",
      genre: "soul",
      mood: "earthy",
    },
    `
    mixolydian-ninths-and-sevenths | Mixolydian Tonic Ninth * | I9 bVIIM7 IVM7 | The flat seventh that colors the tonic is the root of the next major seventh.
    mixolydian-suspension-thirteen | Suspended Tonic to Thirteenth | I7s I13 bVIIa9 I7 | The tonic third arrives with the thirteenth while flat VII confirms the mode.
    mixolydian-low-flat-seven | Mixolydian Flat Seven under Tonic | I7/bVII bVIIM7 IVa9 I7 | The lowest flat seventh stays for the change from tonic seventh to flat-VII major seventh.
    mixolydian-leading-reply | Mixolydian Flat Seven and Raised Leading Tone | I13 bVIIM7 !V7 I7 | Flat seven defines the first half; the leading tone appears briefly in the borrowed dominant.
    mixolydian-minor-voice | Diminished Mediant and Major Subdominant | I7 IIIdim IVa9 bVII I7 | A diminished mediant slides into IV before the modal tonic return.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "cinematic",
      difficulty: "advanced",
      genre: "cinematic",
      mood: "unsettled",
    },
    `
    common-tone-major-mediant | Chromatic Mediant with Shared Fifth | i !III/III bVI i | The chromatic major mediant changes the bass and redirects the phrase through flat VI.
    minor-third-shared-ninth | Parallel-Major Third and Minor Ninth | Im9 !bIIIm7 bVIM7 iv7 | The relative major root briefly takes a minor quality before two diatonic colors return.
    augmented-tone-common | Augmented Tonic as a Passing Color | i !Iaug bVI/I iv i | The augmented tonic changes the third and fifth before the original field returns.
    dark-sudden-tritone | Tritone Major Chord in Minor | i !bVM7 bVIM7 IIm7b5 !V7 i | A chromatic major-seventh side step rises into flat VI before the usual minor approach.
    nested-minor-extensions | Extended Aeolian Reflection * | Im11 bIIIM9 bVIM9 IVm9 | Extended chord colors keep a natural-minor palette throughout the loop.
  `,
  ),
];
