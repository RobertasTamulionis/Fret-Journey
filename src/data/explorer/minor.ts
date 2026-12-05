import { authorProgressions } from "./authoring";

export const minorProgressions = [
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "natural-minor",
      difficulty: "beginner",
      genre: "indie",
      mood: "melancholic",
    },
    `
    aeolian-minor-pendulum | Minor Tonic and Minor Dominant * | i v | Both chords keep the natural minor color; the dominant has no leading tone.
    aeolian-doorway | Aeolian Doorway * | i bVII | The tonic trades places with the major chord a whole step below it.
    minor-common-third | Common Third in Minor * | i bIII | The first chord's third becomes the second chord's root.
    aeolian-submediant-turn | Submediant as a Landing * | i bVI iv bVII i | A minor subdominant intervenes between the two broad major sounds.
    descent-with-lift | Relative Lift after the Descent * | i bVII bVI bIII | The descent turns upward to the relative major at the end of the loop.
    low-note-hill | Plagal Detour beneath the Relative * | bIII bVII iv i bVI | The minor subdominant reaches i early; the submediant then prepares the relative major.
    aeolian-low-return | Minor Dominant to Aeolian Return * | i v bVII bVI | The final major submediant shares two tones with the minor tonic.
    minor-upper-triad | Relative Major above a Minor Bass | i bIII/V iv/IV v i | The relative major over scale degree five delays the bass move to iv.
    minor-rocking-bass | Tonic Pedal and Minor Dominant | i bVI/I i v/bVII i | The held tonic bass gives way to a lower-neighbor bass under v.
    aeolian-close-from-v | Minor Dominant, Then Subdominant | i v iv i | A minor plagal return offsets the minor dominant's unfinished pull.
    slow-relative-fall | Relative-Major Descent to Minor | bIII bVII bVI i | The whole-step descent through two major chords reaches i without V.
    shifting-minor-focal | Three Harmonies on One Bass | i iv/I bVI/I i | The tonic remains in the bass through the subdominant and submediant.
    narrow-fifth-minor | Low Fifth Held under the Relative | i/V bIII/V v i | The bass stays on degree five through three different chords before coming home.
    minor-sixth-open-frame | Open Frame around Flat Six * | i bVI bIII i iv | The relative major leads back to i before a plagal loop boundary.
    darker-ostinato | Split Aeolian Pendulum * | i bVII i bVI | Two major neighbors give alternate answers to the repeated tonic.
    relative-fifth-inversion | Relative Major Bass Turn * | bIII bVII/II i/bIII iv | The bass dips a semitone from the relative root before rising back into i.
    minor-counterpart | Minor Plagal and Dominant Detours | i iv i v i bVI iv i | Three tonic departures alternate between the minor IV, minor V, and major flat VI.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "cinematic",
      difficulty: "intermediate",
      genre: "cinematic",
      mood: "atmospheric",
    },
    `
    minor-neighbor-withheld | Minor Subdominant Ninth through Flat Two | IVm9 bVI/I ~bII i | The tonic comes into the bass under flat VI, then a half-step neighbor leads to the final minor chord.

    minor-open-ninth-pedal | Minor Ninth-Color Tonic Pedal * | Ima9 bVIa9/I iv/I | The tonic stays underneath three harmonies while added ninths soften the first two grips.
    minor-suspended-neighbor | Suspended Aeolian Neighbor * | Is4 i bVIIa9 | The fourth resolves to the minor third before the broader flat VII.
    bright-relative-ninth | Relative Major with an Added Ninth * | i bIIIa9 bVI iv7 | The relative major opens out before the subdominant leads the loop back.
    dark-major-tonic-echo | Same Root, Different Third | i bVI ~I iv i | The major tonic briefly borrows brightness before the minor plagal close.
    minor-sixth-divider | Submediant Changed by a Semitone | i bVI !VI bIII i | The two submediant roots sit a semitone apart between the minor and relative tonics.
    mournful-ninth-inversions | Minor Descent with Persistent Ninth | Ima9 Vm/bVII bVIa9 IVm | The opening tonic and flat VI carry a second as the bass descends from i.
    shallow-minor-color | Suspended Submediant after the Relative | i7 bIII bVIs2 iv7 i | Removing the third from flat VI keeps the middle of the phrase open.
    minor-second-shadows | Minor Tonic after Parallel Phrygian | i ~bII bVII i | The borrowed flat II brings a close upper neighbor into the Aeolian loop of roots.
    shifting-parallel-third | Aeolian to Parallel Dorian | i bVI ~IV i | The raised sixth in major IV answers the natural minor submediant.
    minor-anchor-over-third | Minor Pedal under the Relative Change | i bVI/I bIII/V i/V i | The tonic and dominant bass anchors each support two different harmonies.
    minor-seven-common-tone | Relative Seventh Color | i7 bIIIM7 !bVI7:2 i | The relative major seventh preserves the minor color before a chromatic submediant seventh.
    suspended-relative-cloud | Relative Added Ninth above a Static Fifth | i/V bIIIa9/V bVII i | The opening fifth stays put across the two different harmonic structures.
    reciprocal-tonic-bright | Major and Minor Tonic Mirror * | i ~I bVI iv | The tonic third changes first, then the natural minor background returns.
    dramatic-flat-two-bass | Half-Step Bass into the Minor Tonic | i ~bII/bII i/bIII v i | The bass rises through tonic, flat II, and flat III under the first three events.
    minor-seventh-collapse | Minor Seventh to Bare Suspension | i7 Is2 bVI iv7 | The tonic loses its third and seventh before the full triads return.
    cinematic-inversion-amen | Minor Ending over Held Tonic | bVI bIII iv/I i | Putting the tonic below iv makes the ending a change in harmony over one bass pitch.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "harmonic-minor",
      category: "harmonic-minor",
      difficulty: "intermediate",
      genre: "cinematic",
      mood: "dramatic",
    },
    `
    minor-raised-leading-dyad | Harmonic Minor Half Close | i bIIIaug iv V | The augmented mediant points toward iv, while the phrase ends open on major V.
    bass-four-to-leading | Inverted Dominant in Minor | i iv V7/VII i | The dominant third gives the bass a leading-tone approach to i.
    dark-plain-dominant | Bare Major Dominant in Minor | i bVI V i | The submediant's root falls to V, whose major third leads to the minor tonic.
    neapolitan-first-inversion | Neapolitan Bass on Four | i ~bII/IV V7 i | The borrowed flat II sits over scale degree four before the dominant.
    augmented-dominant-delay | Augmented Relative before a Deceptive Close | i bIIIaug V7 bVI | The raised leading tone enters early; V7 finally diverts to flat VI.
    dominant-bass-echo | Harmonic Minor with Dominant Pedal | i/V V7 i/V V7 i | The dominant bass strings together the first four sonorities before the root-position tonic.
    chromatic-raised-bass-minor | Raised Bass Tone through an Inversion | i bVI/I V7/VII i | A tonic pedal gives way to the dominant third, then rises a semitone home.
    minor-extended-dominant | Flat Ninth at the Minor Close | iv V7b9 i | The dominant adds flat nine before resolving to the tonic.
    leading-and-dominant | Leading-Tone Seventh and Minor Dominant | i VIIdim7 V7 i | The leading-tone diminished seventh and the dominant share three chord tones.
    dominant-nine-from-iv | Phased Dominant at the Minor Cadence | i iv V7b9:2 V7:2 i | Flat nine intensifies the first half of the dominant bar before the seventh resolves.
    bitter-sweet-relative | Augmented Relative, then Minor Tonic | bIIIaug i iv bVI V i | The relative chord's augmented fifth leads upward before a broad subdominant span.
    open-dominant-altered-minor | Minor Half Close on Flat Nine | i iim7b5 V7b9 | The half-diminished predominant leads to an open dominant with a flat ninth.
    lowered-submediant-after-dim | Diminished Predominant after the Submediant | bVI i iidim V7 i | The minor tonic interrupts the progress from flat VI to the diminished predominant.
    major-final-third | Major Third at the Last Arrival | i iv V7 !I | Raising the tonic third makes the last chord major after a minor-key cadence.
    raised-ending-with-inversion | Major Arrival above the Third | i bVI iidim V7 !I/III | The last major tonic keeps its brighter third in the bass.
    leading-tone-secondary-cadence | Applied Dominant toward Minor IV | i V7>iv iv V7 i | Major V of iv opens a local subdominant arrival inside a minor cadence.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "melodic-minor",
      category: "cinematic",
      difficulty: "advanced",
      genre: "cinematic",
      mood: "suspended",
    },
    `
    melodic-minor-open | Melodic Minor Major-Fourth Vamp * | i IV V | The major subdominant introduces the raised sixth before V adds the leading tone.
    melodic-minor-first-inversions | Raised Sixth under Major IV | i IV/VI V/VII i | The final three bass notes climb degrees six, seven and one.
    melodic-minor-six-color | Minor Sixth over a Major Subdominant * | Im6 IV ii | The tonic's natural sixth returns as the third of the major IV.
    melodic-minor-major-seven | Minor Tonic through the Raised Sixth | i ii IV V7 Im6 | The final minor sixth preserves the raised-sixth color after V7.
    melodic-minor-augmented-arch | Melodic Minor Augmented Mediant | i bIIIaug IV ii V Im6 | A bright augmented mediant and major IV emphasize the raised upper scale.
    melodic-minor-half-open | Melodic Minor Half Close | i ii7 V7 IV7 V | The final IV7–V move makes a suspended-sounding detour away from the first V7.
    melodic-minor-light-leading | Melodic Minor Leading-Tone Turn * | Im6 VIIm7b5:2 i IV7 | The half-diminished seventh leads to i before the raised sixth returns in IV7.
    melodic-minor-six-shade | Melodic Minor Plagal Recoloring | Im6 IV ~iv i | Lowering the major IV third changes one note before the tonic returns.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "dorian",
      category: "modal",
      difficulty: "intermediate",
      genre: "indie",
      mood: "open",
    },
    `
    dorian-natural-six-return | Dorian Supertonic Loop * | i ii IV | The ii and IV both sound the raised sixth that identifies Dorian.
    dorian-minor-third-early | Dorian Relative-Color Arch * | i bIII ii IV | Flat III gives way to two chords carrying Dorian's natural sixth.
    dorian-fifth-shift | Dorian Minor-Dominant Drift * | i v IV i | The minor dominant turns plagal through IV instead of acting as major V.
    dorian-bass-six | Dorian Sixth in the Bass | i IV/VI bVII i | The characteristic sixth rises through flat seven to the tonic.
    dorian-seven-and-two | Dorian Seventh Extension | i7 ii7 IV i | The minor seventh chords lead to a major subdominant before returning to the tonic.
    dorian-tonic-switch | Dorian Suspended to Minor | Is4 Im6 IV7 i | Minor six and IV7 both highlight the raised sixth after the initial suspension.
    dorian-open-11 | Dorian Overlapping Elevenths * | Im11 IV9 iim7 | The eleventh sound on i flows into a ninth on IV and a minor seventh on ii.
    dorian-plagal-modified | Dorian Minor-to-Major Subdominant | i ~iv IV i | The change from minor IV to major IV lets the lowered sixth rise.
    dorian-major-sixth-frame | Dorian Sixth-Degree Half-Diminished | i VIm7b5 IV bVII i | The natural sixth is the root of the half-diminished passing chord.
    dorian-dominant-avoidance | Suspended Fifth and Dorian IV * | i Vs4 IV ii | The fifth-degree suspension avoids a raised leading tone and leaves room for IV.
  `,
  ),
];
