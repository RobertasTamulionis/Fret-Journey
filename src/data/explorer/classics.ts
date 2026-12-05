import { authorProgressions } from "./authoring";

export const classicsProgressions = [
  ...authorProgressions(
    {
      tonalFramework: "major",
      category: "major-diatonic",
      difficulty: "beginner",
      genre: "folk",
      mood: "warm",
    },
    `
    tonic-after-dominant | Plain Dominant Close | V:2 I:6 | The major dominant leads directly to a sustained tonic.
    plain-three-chords | Three-Chord Homecoming | I IV V I | The subdominant opens space for a clear dominant-to-tonic close.
    folk-half-close | Tonic and Plagal Half Close | I IV I V | A quick plagal return makes the final dominant sound like a question.
    leaning-amen | Early Dominant, Late Amen | I V IV I | The dominant steps down to IV before the plagal close.
    folk-upper-neighbor | Subdominant Neighbor Loop * | I IV | Two major triads alternate without the pull of a dominant chord.
    folk-relative-neighbor | Relative Minor Pendulum * | I vi | The tonic and relative minor share two notes and alternate without a cadence.
    ascending-bass-arch | First-Inversion Folk Climb | I ii I/III IV V I | First-inversion I lets the bass rise through the first five scale degrees.
    neighbor-bass-line | Tonic Crosses the Leading Tone | I V/VII IV/VI V | Inverted V and IV fill in the bass descent before the final dominant.
    two-directions | Open and Closed Answers | I IV V I vi IV I | The dominant closes the first phrase and a plagal return closes the second.
    mediant-folk-answer | Mediant to Plagal Answer | I iii IV I | A move to iii keeps two tonic notes before the plagal return.
    relative-folk-turn | Relative Minor to Subdominant * | vi IV I iii | The last chord shares two notes with the relative minor where the loop starts again.
    five-over-tonic | Tonic Triad over the Fifth | I IV I/V V I | The second tonic triad puts scale degree five in the bass before V.
    suspension-amen | Fourth Held over Home | IV Is4 I | The tonic suspension carries the subdominant's root into the final chord before resolving.
    returning-third | Mediant and Submediant Close | I iii vi ii V I | The mediant hands the harmony to a circle-of-fifths return through vi, ii and V.
    bass-six-to-five | Sixth to Fifth under Major Chords | IV/VI V I/III IV | The inverted first IV steps down to V; the second IV is approached from below.
    rising-fourths | Ascending Fourths to Half Close | iii vi ii V | Successive fourths in the roots lead to an open ending on V.
    tonic-common-bass | Tonic Bass under the Subdominant | I IV/I I V I | The tonic pedal colors the first IV and the bass moves for the final cadence.
    early-submediant | Tonic Interruption with Relative Minor * | I vi I IV | Brief visits to vi and IV frame the repeated tonic without a dominant.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "major",
      category: "pop-rock-loop",
      difficulty: "beginner",
      genre: "pop",
      mood: "anthemic",
    },
    `
    relative-pivot | Relative Minor Reprise * | I IV vi V vi | V redirects to vi before the loop carries it back to I.
    tonic-questions | Tonic and Dominant with Suspended Answer * | I V Is2 IV | The tonic returns with its second in place of its third before the final IV.
    pop-supertonic-fall | Supertonic after the Relative * | vi ii IV I | The related minor chords give way to a plagal return.
    chorus-fifth-pivot | Rising Submediant Chorus * | IV V vi ii | A deceptive move into vi opens a quieter departure to ii.
    first-inversion-chorus | Chorus with a Bass Descent * | I V/VII vi iii/V IV/VI | The middle inversions take the bass down through degree five before it rises into IV.
    fifth-suspended-answer | Suspended Fifth in the Relative Loop * | vi IV Vs4 I | The suspended dominant omits its leading tone but still sets up the tonic return.
    broad-three-chord | Plagal Rock Loop * | I V IV | The loop closes with IV to I after the dominant goes to the subdominant.
    major-second-rise | Supertonic and Mediant Rise | I ii iii IV V I | Stepwise triad roots lead to a conventional V–I close.
    upper-triad-response | Mediant Trade into the Relative * | I V iii vi IV | Starting on iii, the inner iii–vi move supports the later arrival on IV.
    open-chorus-descant | Added Ninth on the Last Turn * | IV I V vi IVa9 | The last IV adds its ninth after a deceptive move into vi.
    shared-note-bridge | Relative Bridge with a Tonic Reprise | I vi ii IV V vi I | The dominant first evades I, which returns directly from the relative minor.
    pop-four-fifth-pair | Subdominant and Dominant Pivot * | I IV V | The dominant resolves to the tonic at the loop boundary.
    second-before-fourth | Major Chorus with Supertonic Turn * | I ii IV V vi IV | The first half approaches V through ii and IV; the last two chords soften the way back.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "minor",
      category: "natural-minor",
      difficulty: "beginner",
      genre: "acoustic",
      mood: "reflective",
    },
    `
    folk-minor-pair | Minor Plagal Folk Loop * | i iv | Two minor triads keep the tonic pitch in the harmony.
    relative-minor-acoustic | Relative Major Clearing * | i bIII iv bVII | The relative major brightens the first half before the minor subdominant returns.
    acoustic-descending-bass | Minor Folk Bass Descent | i vm/bVII bVI i/V iv:2 v:2 i | Inversions sustain a scale-wise bass descent into iv before the close.
    folk-relative-close | Minor to Relative Major | i iv v bIII | A minor dominant bypasses the minor tonic and opens onto the relative major.
    three-chord-minor | Aeolian Three-Chord Loop * | i bVI bVII | Two major chords walk back to the minor tonic without a raised leading tone.
    plagal-relative-opening | Minor and Relative Plagal Split | bIII bVI bIII i iv i | A plagal gesture is heard first in the relative major and then in minor.
    minor-fifth-folk | Minor Dominant Folk Arch | i v bVII iv i | The minor dominant opens outward to flat VII before the plagal return.
    turning-relative-bass | Relative Major and Its Shared Bass | i bIII bVI i/bIII iv i | An inverted tonic returns the bass to the relative major root before the closing iv.
    acoustic-minor-six | Aeolian Submediant Pedal | i bVI/I iv i | The tonic remains under flat VI before moving to the minor subdominant.
    soft-relative-release | Relative-Major Refrain | bIII bVII bVI iv bIII | The two subdominant colors divert the relative major away from a plain dominant close.
    minor-half-turn | Aeolian Half Turn | i iv bVI v | The minor dominant ends the phrase without imposing a leading tone.
    related-tonics | Related Tonics with Two Returns | i bIII bVII bIII i | Flat VII supports the relative major before the last minor tonic.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "major",
      category: "cadence",
      difficulty: "intermediate",
      genre: "traditional",
      mood: "resolved",
    },
    `
    tonic-first-inversion | First-Inversion Tonic Half Close | I/III IV ii/IV V | The bass rises to IV and stays there through the supertonic inversion.
    plagal-supertonic | Minor Supertonic Plagal Close | ii I | A soft supertonic-to-tonic return bypasses V.
    interrupted-cadence | Deceptive Cadence and Recovery | I ii V7 vi IV V I | The dominant first goes to vi, then closes on the tonic the second time.
    broken-amen | Plagal Close with Inverted Arrival | IV I/III I | The subdominant falls to the tonic third before the bass reaches the root.
    cadence-double-sus | Dominant Suspension and Release | ii7 V7s:2 V7:2 I | The dominant third arrives only after the suspension releases.
    parallel-mostly-major | Borrowed Subdominant Half Close | I IV ~iv V | The minor form of IV darkens an otherwise conventional half cadence.
    one-step-further | Dominant Return with Postcadential Amen | ii V I IV I | A plagal tag follows the initial authentic close.
    secondary-pair | Supertonic Arrival and Half Close | V7>ii ii IV V | The applied dominant makes ii sound momentarily like a point of arrival.
    subdominant-triad-change | Subdominant to Deceptive Close | IV V vi | The expected tonic is replaced by its relative minor.
    sixth-added-cadence | Added Sixth over Home | IV V7 I6 | The tonic's added sixth softens the last sonority after a clear V7.
    applied-open-ending | Half Close through V of V | I IV V7>V V | An applied dominant strengthens an ending that still stops short of tonic.
    minor-four-on-the-tonic | Minor Plagal Cadence over a Pedal | IV ~iv/I I | The major subdominant becomes minor over the tonic before the final chord settles.
    consecutive-inversions | Lower-Neighbor Bass Cadence | I V/VII I IV/VI V I | The slash chords distinguish passing bass motions from the main root-position close.
    long-folk-close | Extended Plagal and Authentic Fold | I IV I/III ii vi IV V I | The inverted tonic links IV to ii; the later IV opens the final cadence.
  `,
  ),
  ...authorProgressions(
    {
      tonalFramework: "blues",
      category: "blues",
      difficulty: "intermediate",
      genre: "blues",
      mood: "earthy",
    },
    `
    swing-three-turn | Blues Dominant Walkback | I7 V7 IV7 I7 | The blues turnaround visits the fifth and fourth before returning to a dominant-quality tonic.
    tonic-blue-pivot | Mix of Major and Blues Tonic | I7 IV7 I V7 I7 | The tonic briefly loses its flat seventh before the usual turnaround.
    suspended-blue-home | Blues Home through Suspended IV | V7 IV7s IV7 I7 | The subdominant suspends its third during the walk back from V7.
    blue-minor-third | Tonic Seventh to Minor Subdominant | I7 ~iv I7 V7 | The minor IV introduces the tonic's flat sixth as a color within the blues.
    ninth-blues-phrase | Ninths on the Change | I7 IV9 I7 V9 I7 | Ninths mark the two changes while the tonic stays a plain dominant seventh.
    turnaround-landing | Upper-Neighbor Blues Turnaround * | I7 V7 I7 IV7 V7 | A second V7 closes the loop; the first is a short tonic departure.
    suspended-blues-bridge | Suspended Tonic Bridge | I7 IV7 I7s I7 V7 IV7 I7 | The suspended tonic falls back into I7 before the final walkdown.
  `,
  ),
];
