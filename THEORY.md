# Fret Journey theory contract

This document defines what “correct” means inside Fret Journey. Theory behavior
must follow this contract and pass `npm run theory:check` before it is changed.

## Scope

- Western 12-tone equal temperament (12-TET).
- Pitch-class identity is stored separately from written note spelling.
- Scale and chord labels use academically correct diatonic spelling.
- The tonic selector exposes the 15 spellings used by the conventional
  major-key signature set: C, C♯, D♭, D, E♭, E, F, F♯, G♭, G, A♭, A, B♭,
  B, and C♭.
- Those spellings are reused as tonics for every supported scale. A supported
  tonic/scale pairing is not necessarily a conventional key signature.
- Written notes support up to triple sharps and flats when the diatonic letter
  requires them. The selectable tonics and relative degree alterations retain
  their existing limits.
- Tuning controls may show paired enharmonic pitch-class labels such as C♯/D♭
  because custom tuning selects a sounding pitch class, not a tonal spelling.

Enharmonic notes may sound alike in 12-TET while serving different written and
harmonic roles. For example, C♯ major contains B♯, not C natural. The application
therefore stores a fret's sounding pitch class independently from the spelling
derived from the selected tonic and scale.

## Supported scales

| Scale | Scale-degree formula | Harmony shown |
| --- | --- | --- |
| Major | 1 2 3 4 5 6 7 | Diatonic triads, seventh chords, and ninth chords |
| Natural Minor | 1 2 ♭3 4 5 ♭6 ♭7 | Diatonic triads, seventh chords, and ninth chords |
| Minor Blues | 1 ♭3 4 ♭5 5 ♭7 | Common blues I–IV–V major, dominant-seventh, and dominant-ninth harmony |
| Harmonic Minor | 1 2 ♭3 4 5 ♭6 7 | Diatonic triads, seventh chords, and ninth chords |
| Phrygian Dominant | 1 ♭2 3 4 5 ♭6 ♭7 | Diatonic triads, seventh chords, and ninth chords |

“Minor Blues” is explicit because major and minor blues scales are different.
The I–IV–V display is labeled and implemented as common blues harmony; it is not
described as harmony obtained by stacking only notes of the minor-blues scale.

### Analysis collections

Major and Natural Minor also represent Ionian and Aeolian respectively. They
retain their existing IDs. The same scale tone helper supports Dorian, Phrygian,
Lydian, Mixolydian, Locrian, ascending melodic minor, major/minor pentatonic,
and major blues. The existing Minor Blues scale remains the canonical minor
blues collection. These additional collections are available to theory and
catalog metadata. The five guitar scale controls and saved Builder context IDs
keep their existing set.

The tonal framework names the tonal center and collection used to interpret a
progression. The catalog's reviewed scale context is an editorial label.
`compareHarmonyToScale` compares sounding pitch classes against a specifically
rooted collection and reports missing tones, including whether all required
tones fit. It can compare a whole progression or one chord against a candidate
chord scale. Neither pitch-set containment nor a missing tone determines the
best improvisation choice. A practical scale can omit chord tones, and players
can introduce tension deliberately. No chord-scale recommendation engine is
implied by this comparison.

## Musical context analysis

Musical context is derived from the selected tonic and scale plus an optional
resolved chord. It is not stored as a second scale or chord model. For any pitch
class, the domain layer can independently report its scale membership, spelled
scale tone, degree label, and tonic-relative interval; its membership and
authored role in the active chord; and whether it is the scale tonic or chord
root. A note may therefore be outside the selected scale while remaining a
valid tone of a borrowed, applied, or chromatic chord.

Chord-role analysis uses each resolved formula tone's authored role, semitone
distance, diatonic movement, and behavior. Suspended seconds and fourths remain
`second` and `fourth` roles rather than being mislabeled as thirds. Added tones,
sixths, sevenths, ninths, alterations, and slash-bass chords retain the same
resolved formula data used by Progression Lab.

Scale-color degrees identify especially useful distinguishing color relative to
a nearby/common reference scale. They are not a list of every interval that
defines the scale or its basic chord quality, and they do not rank all other
degrees as unimportant. The current metadata is deliberately limited to the
five shipped scales:

- Major has no separately marked characteristic degree because it is the
  reference collection.
- Natural Minor marks ♭6, which distinguishes Aeolian color from the otherwise
  close Dorian minor collection. The defining ♭3 minor-quality interval is not
  duplicated as color metadata.
- Minor Blues marks ♭5, the chromatic blue note that distinguishes the
  six-tone collection from minor pentatonic. Its ♭3 and ♭7 remain available
  through ordinary scale-degree analysis.
- Harmonic Minor marks the raised 7 that distinguishes it from Natural Minor.
- Phrygian Dominant marks ♭2 and 3, the defining contrast around its tonic.

Chord transitions are pitch-class relationships, not guitar-position voice
leading. Common tones are exact shared pitch classes with their roles in both
chords. Leaving and entering tones are set differences. For each leaving tone,
nearest destination chord tones by pitch class are derived from clockwise and
counterclockwise 12-TET distance; tied nearest targets are retained. This is
only pitch-class proximity. It does not claim a preferred melodic resolution,
harmonic destination, voice-leading choice, string, fret, octave, fingering, or
voicing path.

Progression-context analysis composes the existing resolved progression with
the selected scale. Each step exposes its chord-tone note contexts and its
derived transition from the previous chord and to the next chord. Catalog
templates remain immutable, and derived context is not stored in Redux.

The main Fretboard presents Scale Identity from the same scale definitions:
correctly spelled notes, degree formula, and the limited color-degree metadata
above. When a chord is active, its compact Note Roles guide derives one shared
pitch-class context map and reports each chord tone's scale relationship beside
its chord-relative interval. Other scale tones and chord tones outside the
scale remain separate categories. These summaries do not add fingering or
melodic recommendations and do not add text to individual fret cells.

Progression Detail derives one semantic entry for each of the twelve pitch
classes from its selected step. Its Harmonic Context neck shows every selected-
scale tone plus every active-chord tone, including chord tones outside the
scale. Chord tones use chord-relative interval labels; remaining scale tones
use scale-degree labels. The active chord root is visually strongest, while
scale tonic and scale-color status remain independent, quieter facts. This is
still a pitch-class map: it does not choose a bass, inversion, fingering,
voice-leading path, or melodic resolution.

Progression Detail also presents the previous-to-active chord transition from
the existing progression-context analysis. It lists exact common pitch classes,
leaving tones, entering tones, and the old/new chord-relative roles of common
tones. The first step has no fabricated predecessor. Nearest pitch-class target
data remains outside this presentation and is not described as voice leading.

Progression Detail may additionally derive one register-aware chord-tone target
per progression step for Smooth, non-descending Ascending, and non-ascending
Descending example pathways. Candidates come only from the actual resolved
chord tones and verified open-string MIDI pitches within the selected fret
boundary. Path comparison minimizes the largest MIDI leap before total MIDI
movement, then uses physical fret and string movement only as secondary
preferences. Equal MIDI pitches are retained as genuine common notes; octave-
equivalent pitch classes are not silently substituted. The result is a
deterministic playable example, not a claim of optimal fingering or a uniquely
correct melody.

Register-aware pathways are unavailable for pitch-class-only custom tunings.
The application does not infer their string octaves or borrow registered
Standard-tuning pitches. Open-string targets remain fret 0 positions and are
shown through the tuning controls rather than fabricated fretboard cells.

Improvisation Mode is a focused projection of the resolved progression and
musical-context analysis, selected with `mode=improv` on the progression-detail
URL. It does not construct new chords or generate a melody. Chord Tones Only
emphasizes every resolved active-chord tone; Target the Third uses only a tone
whose resolved role is `third` and reports its absence for suspended or
power-chord material; Connect the Changes distinguishes exact common tones,
next-chord destinations, and one- or two-semitone directional approaches.
Common tones are never classified as approaches, and proximity is presented as
a possibility rather than a promised resolution. The last step connects to the
first only for loop-form progressions; sequence endings have no invented next
chord. Pitch-class guidance remains valid for custom tunings without inferring
string octaves or exact-register movement.

Registered instrument tunings are ordered from the highest physical string to
the lowest and store one exact open-string MIDI pitch per string. The catalog
contains five six-string presets (E Standard, E-flat Standard, D Standard,
Drop D, and Drop C), two seven-string presets (B Standard and Drop A), and two
eight-string presets (F-sharp Standard and Drop E). Selecting a preset derives
its pitch-class tuning from those same MIDI values atomically. Manual string
editing remains pitch-class-only and always invalidates registered octave data,
even when the edited pitch classes happen to match a known preset.

## Chord construction

For seven-note scales, chords are constructed by stacking thirds from each scale
degree and wrapping through the scale while preserving every note's diatonic
spelling:

- triads use 1–3–5;
- seventh chords use 1–3–5–7;
- ninth chords use 1–3–5–7–9.

A ninth chord includes its seventh; it is not treated as a triad with an added
second. Chord labels are derived from the resulting intervals, so major,
dominant, minor, half-diminished, diminished, minor-major, augmented-fifth, ♭9,
and ♯9 structures remain distinct. Chord-tone roles (root, third, fifth,
seventh, and ninth) drive fretboard styling, while the visible labels use exact
interval names such as R, M3, d5, M7, or A9.

Triad quality is determined from the first three chord tones:

- major: 1–3–5;
- minor: 1–♭3–5;
- diminished: 1–♭3–♭5;
- augmented: 1–3–♯5.

Minor-blues common harmony uses major triads on degrees I, IV, and V. Seventh
mode adds each chord's minor seventh, and ninth mode also adds its major ninth,
producing I7–IV7–V7 or I9–IV9–V9. Those chord tones intentionally need not all
belong to the selected minor-blues scale.

## Progression formulas

Progression Lab stores each progression once as an authored relative harmonic
formula. Transposed chord names and Roman-numeral labels are derived output;
neither is parsed back into the theory model.

Relative roots use the seven conventional tonic-relative major-scale letter
degrees as their coordinate system, even when a template is compatible with a
minor or modal context. A degree alteration changes its sounding pitch while
retaining its diatonic letter. For example, degree 3 in C is E, while flat 3 is
E♭. This makes formulas such as `i–♭VII–♭VI`, `♭II–I`, and `♭VII–I`
explicit rather than silently changing the meaning of a degree when the scale
selector changes.

Each progression step owns:

- a stable step identifier;
- a root degree and optional chromatic alteration;
- a chord-formula identifier;
- a positive harmonic duration in beats;
- an optional authored function and annotation;
- an optional relative bass specification;
- an optional applied-chord target, such as the target degree in `V/V`.

Applied dominants are resolved from their target. `V/V` in C therefore has D
as its root and uses the dominant-seventh formula when that formula is
authored; it is never substituted with the diatonic ii chord. Slash basses are
resolved and spelled independently, must belong to the authored chord for the
initial catalog, and are included in the displayed chord name.

Every progression declares compatible application scales. Compatibility is a
property of the authored template, not permission to reinterpret its formula.
An incompatible current scale may be explained or filtered, but the stored
roots and chord formulas remain unchanged.

### Generic chord formulas

Progression formulas are deliberately separate from the existing
`ScaleChord` and `ChordQuality` types. A generic formula records:

- a stable formula identifier and compact display suffix;
- the Roman-numeral case and decoration rule;
- every tone's semitone interval from the root;
- every tone's diatonic letter movement from the root;
- its chord-tone role;
- whether the tone is required or optional;
- explicit extension, suspension, alteration, omission, and replacement
  behavior.

The initial resolver supports major, minor, diminished, and augmented triads;
dominant, major, minor, half-diminished, and diminished sevenths; suspended
seconds and fourths; major and minor added ninths; major and minor sixths; and
dominant-seven suspended-fourth chords. Authored formula type always wins over
the Fretboard's global `Triads | 7ths | 9ths` interface setting.

The centralized `power5` formula contains only the required root and perfect
fifth. It has no third, so downstream analysis must not infer major or minor
quality and Improvisation Mode must report its Target the Third objective as
unavailable.

#### Extended and altered formulas

The following rows include the theoretical stack. Scale degrees above 8 retain
their compound interval numbers and letters, regardless of the pitch-class
octave reduction used for comparison.

| Suffix | Degrees above root | Optional roles in expanded voicings |
| --- | --- | --- |
| 9 | 1 3 5 ♭7 9 | 5 |
| maj9 | 1 3 5 7 9 | 5 |
| m9 | 1 ♭3 5 ♭7 9 | 5 |
| 11 | 1 3 5 ♭7 9 11 | 3, 5, 9 |
| m11 | 1 ♭3 5 ♭7 9 11 | 5, 9 |
| 13 | 1 3 5 ♭7 9 11 13 | 5, 9, 11 |
| maj13 | 1 3 5 7 9 11 13 | 5, 9, 11 |
| m13 | 1 ♭3 5 ♭7 9 11 13 | 5, 9, 11 |
| 7(♭9) | 1 3 5 ♭7 ♭9 | 5 |
| 7(♯9) | 1 3 5 ♭7 ♯9 | 5 |
| 7(♯11) | 1 3 5 ♭7 ♯11 | 5 |
| 7(♭13) | 1 3 5 ♭7 ♭13 | 5 |

The dominant 11 stack retains the major third in theory and marks it optional
in practice because it clashes with the natural 11. The natural 11 in a 13
stack is optional, and an altered extension retains its named diatonic letter
(e.g. D♯ in C7(♯9), even though it sounds like E♭). Required and optional flags
govern expanded voicing for these chord identities, following
the distinction between theoretical spelling and actual voicing in
[Open Music Theory](https://viva.pressbooks.pub/openmusictheory/chapter/chord-symbols/).
All twelve new formulas are gated out of the compact policy. The expanded
policy resolves grips where the instrument and policy permit them. The playable
catalog and Builder continue to use compact policy, whose existing 17 Builder
choices and stored definitions remain supported.

### Local authored progressions

Progression Builder definitions use absolute, explicitly spelled roots rather
than the catalog's relative roots. Changing the analysis tonic or scale changes
classification and contextual labels only; it never transposes a chord,
changes an inversion, or reorders a step. An optional slash bass must resolve
to one of the chord formula's pitch classes. The narrow authored resolver
projects these definitions into the existing resolved-chord consumer contract
at four beats per chord without enrolling them in the static catalog.

Chord tones are spelled by both pitch interval and diatonic letter movement.
This preserves spellings such as F♯ rather than G♭ when F♯ is the chordal
third, and preserves the written accidental where the chord requires it.

### Roman labels and harmonic scope

Roman labels are derived from the root degree, its alteration, formula case,
formula decoration, applied target, and optional bass. Major-family,
dominant, suspended, and added-tone formulas use uppercase numerals;
minor-family formulas use lowercase; diminished and half-diminished formulas
add their conventional symbols. Borrowed, applied, modal-interchange, and
chromatic scope is authored metadata and is surfaced by the interface rather
than inferred only from capitalization.

Catalog validation checks that a diatonic or modal step's chord tones are
contained in its declared framework. Here the existing diatonic label means
within the stated scale, including harmonic minor. Modal harmony within a
stated mode has its own scope. Borrowing and interchange are editorial accounts
of the source of a color, secondary dominant labels require a valid applied
target and dominant root, and chromatic is used for color without a more
specific implied function. Blues harmony has its own scope. Its dominant
chords can sit outside the reviewed minor blues improvisation collection.
Catalog device filters use the scopes actually present in the progression.

## Progression catalog contract

Every shipped template has a stable ID and slug, compatible tonal frameworks,
ordered steps, category, discovery tags, meter, an original short explanation,
an editorial-review state, and one or more valid source-ledger references. A
template may instead cite the explicit Fret Journey editorial source record
when it is an original theory exercise rather than a corpus-derived claim.

Editorial identity is the stable catalog ID and slug. Harmonic sequence
identity uses tonic-relative root pitch class, chord formula, explicit bass
pitch class, and loop or sequence form. Rhythmic sequence identity also includes
the beat duration of every step. Both canonicalize loop rotations, preserve
sequence order, and ignore voicings, key, enharmonic spelling and editorial
analysis. They preserve event boundaries and distinguish a specified bass from
an unspecified one. They do not model meter or tempo, and do not equate functional substitutions,
different tonic-relative harmonies, or shortened repetitions. The older
analysis-aware signature remains available separately.

The 225 compact Lab editorial records cover 225 rhythmic sequences and 223
harmonic sequences. The two timing-only pairs remain in Lab. Explorer reuses
210 Lab references and adds 290 reviewed original definitions. Its 500
harmonic identities are counted once across 501 memberships. Explorer uses
the same progression schema and resolver. Its validation admits reviewed
records and expanded chord formulas while the compact validation continues
to require verified records and compact-compatible formulas.
Distinct source works may contribute to
frequency evidence, but repeated sections within one work count once. The
production bundle contains only reviewed relative templates and source IDs,
not raw corpus files, song titles, artist names, lyrics, or complete song
charts.

## Fretboard label semantics

The four display modes are mutually exclusive and answer different learning
questions:

- **Notes** labels selected-scale positions with their correctly spelled note
  names.
- **Scale Degrees** labels those positions with the selected scale's degree
  formula.
- **Intervals** labels those positions as intervals measured from the tonic.
- **Chord Tones** highlights the active chord's pitch classes throughout the
  rendered neck, labels them with chord-relative intervals, and visually mutes
  other scale positions. Minor-blues harmony may introduce chord tones outside
  the selected scale, as described above.

## Fretboard and harmony boundaries

- `ScaleChord` describes harmonic content: scale degree, chord name and quality,
  size, and ordered spelled pitch-class tones with root, third, fifth, seventh,
  and ninth roles. It does not describe a guitar grip.
- Chord Tones maps matching pitch classes across every rendered fret. It does
  not select a bass note or inversion, decide omissions or doublings, assign
  fingers, barres, or mutes, or guarantee a playable hand shape.
- The beginner tuning controls retain a highest-string-to-lowest-string
  `PitchClass[]`. Exact registered tuning is stored alongside it only while the
  register is verified.
- Fret positions are rendered from fret 1 through the selected fret count.
  Open-string pitch classes appear in the tuning controls, not as fret-0 grid
  positions.
- The descending pitches used internally by shape generation express relative
  string order. They are not a general registered-pitch or audio model,
  especially for re-entrant or otherwise custom tunings.
- The existing scale-chord selector remains degree-based and separate from a
  generic progression-chord reference. It must not be used for borrowed,
  applied, suspended, altered, or slash chords.
- Progression-wide voice-leading, playback, finger assignments, practice
  scoring, and automatic omission choices remain outside the current model.

## Fretboard shape standard

Fret Journey uses three deliberately named systems. A shape is a visualization
aid, not a different scale, a finger assignment, or a guarantee that all shown
notes form one simultaneous physical grip. Every highlighted fret must belong
to the selected scale, and this is enforced by executable checks on 6-, 7-, and
8-string tuning. The two supported fret views present the same complete shapes
cyclically. The enlarged 12-fret view projects each shape onto one octave: fret
13 continues at fret 1, fret 14 at fret 2, and so on. The 24-fret view shows two
octave-equivalent placements of each shape. The second placement begins 12
frets above the first; any part beyond fret 24 continues from fret 1. These
rules apply consistently to 3NPS, CAGED, Pentatonic, Blues, and CAGED chord
anchors.

### 3NPS

Each position starts on a successive scale tone on the lowest string and places
three consecutive ascending scale tones on every string. Every seven-note scale
offered in this system has seven positions. The algorithm follows the selected
tuning rather than assuming a fixed six-string fret diagram. 3NPS is not offered
for Minor Blues; its six-note vocabulary is represented through Blues Boxes.

### CAGED

CAGED is offered for Major and Natural Minor when the highest six strings retain
standard-tuning intervals. Uniformly transposed standard tuning remains valid.
Seven- and eight-string instruments keep the canonical CAGED geometry on their
highest six strings; additional bass strings are deliberately not presented as
part of the named chord form.

The five controls are explicitly C, A, G, E, and D. Each scale layout contains a
ringed tonic-chord anchor derived from that movable chord form: 1–3–5 for Major
and 1–♭3–5 for Natural Minor. The surrounding highlighted notes complete the
selected scale shape. In the 24-fret view, the complete scale layout and its
ringed chord anchor appear in both octave-equivalent places; a placement crossing
fret 24 continues at fret 1. The shared 12-fret octave projection retains each
position's string, pitch-class, scale-degree, and chord-anchor identity. Either
view can split a form across the right and left edges of the visualization, but
keeps all five CAGED controls available without dropping any notes from the form.

Ringed CAGED anchors are harmonic and form landmarks. A form split by the
cyclic fret-24-to-fret-1 projection is not asserted to be one simultaneously
playable voicing.

CAGED is not offered for altered top-six-string tunings, Harmonic Minor,
Phrygian Dominant, or Minor Blues. Fret Journey does not relabel generic fret
windows as CAGED shapes.

### Pentatonic and Blues boxes

Major and natural-minor pentatonic use five movable, two-notes-per-string cyclic
boxes. Minor Blues uses the minor-pentatonic boxes with the ♭5 blue note added
inside each box's fret span. Pentatonic boxes are not offered for Harmonic Minor
or Phrygian Dominant because there is no single universally implied pentatonic
subset for those scale names.

## Registered guitar tuning

Registered pitches use MIDI note numbers solely as an exact pitch-and-octave
coordinate; this does not imply audio playback. Arrays retain the application's
internal highest-string-to-lowest-string order.

The verified defaults are:

| Instrument | Registered open strings, highest to lowest |
| --- | --- |
| 6 string | E4 (64), B3 (59), G3 (55), D3 (50), A2 (45), E2 (40) |
| 7 string | E4 (64), B3 (59), G3 (55), D3 (50), A2 (45), E2 (40), B1 (35) |
| 8 string | E4 (64), B3 (59), G3 (55), D3 (50), A2 (45), E2 (40), B1 (35), F♯1 (30) |

Changing string count restores that configuration's exact registered default.
The current pitch-class-only tuning control does not ask for octave. Changing a
string to a non-default pitch class therefore marks the whole tuning as
unregistered instead of guessing an octave. Returning every string to the
selected configuration's exact default pitch classes restores its registered
default. Uniformly transposed, drop, and re-entrant custom tunings remain
usable for pitch-class fretboard views and dynamic chord diagrams. Those
diagrams use the edited pitch classes to calculate exact strings and frets, but
they do not claim an exact sounding bass or inversion until a future
register-aware editor records every open-string octave explicitly.

## Playable voicing contract

A generated chord shape is a physical, non-cyclic string-and-fret assignment.
It is unrelated to CAGED overlay projection. The generator request contains the
chord name, root, every spelled chord tone and role, required-tone metadata, an
optional authored slash bass, the selected pitch-class tuning, and exact
registered open pitches when available. Formula identifiers never decide
whether a diagram can render.

The `dynamic-chord-v1` generator follows one shared contract for scale and
progression chords:

- every authored chord pitch class and role appears exactly once;
- no non-chord pitch class, omission, or doubling is introduced;
- each tone occupies a distinct string and every unused string is explicitly
  muted;
- open strings and physical frets 1 through 12 are eligible;
- all string subsets are searched rather than requiring adjacent strings;
- a maximum four-fret span is preferred and covers every current chord on all
  registered defaults; only a custom tuning with no compact complete result may
  use the deterministic wide fallback, up to an eleven-fret span;
- registered tunings calculate every sounding MIDI pitch and the true bass;
- an authored slash bass must be the lowest sounding registered pitch;
- pitch-class-only custom tunings place an authored slash bass on the lowest
  physical string used but label its exact register as unknown;
- deterministic deduplication and ranking prioritize the requested/root bass,
  contiguous string groups, smaller spans, lower positions, and open strings;
- at most sixteen ranked alternatives are returned for one chord request.

The progression workspace exposes every alternative returned by that request.
It groups exact physical signatures into Open, frets 1–4, frets 5–8, and frets
9–12 presentation regions without merging, rewriting, or claiming additional
voicings. A grip that crosses a region boundary keeps its full exact fret-range
label. The selected signature is remembered independently for each progression
step during the current workspace session.

The current chord universe contains three, four, or five distinct tones, so it
fits the six-string minimum without omission. The exhaustive contract verifies
all 1,395 scale chords and all 14,475 resolved progression events on each
registered 6-, 7-, and 8-string default: 47,610 chord-and-tuning contexts with
at least one complete generated result.

The compact policy does not emit omissions, doublings, or fingerings. Its
diagrams support the existing playable catalog and Builder chord sets.

Seven- and eight-string results always contain seven or eight explicit string
states. A shape that uses fewer strings mutes the remainder; it is never
rendered as an unlabeled six-string substitute.

Chord diagrams reverse the internal high-string-to-low-string array only for
presentation: the bass-side physical string is drawn on the left and the
treble-side string on the right. Each diagram exposes a textual description of
the chord, tuning, string count, mute/open/fret states, frets, register status,
calculated bass when available, and omissions.

`Selected Voicing` displays only the exact string-and-fret positions of the
chosen grip. `All Chord Tones` displays every matching pitch class across the
neck. Choosing a generated grip returns the interface to `Selected Voicing` so
the requested physical assignment is visible. These modes are never described
as equivalent.


Progression selection and guitar changes use one resolved voicing per authored
step. Valid signatures are preserved against newly generated candidates; invalid
signatures deterministically select the first ranked candidate, and removed step
selections are discarded. Catalog diagrams, exact-position fretboard views,
shape previews, Builder diagrams, and audio use those same resolved objects.
No selected voicing objects or MIDI pitches are retained across regeneration.

Voicing requests include the global configured fret count. The effective search
range is open strings through `min(configured fret count, 12)`; selecting a
24-fret instrument does not enable upper-neck generation. Both progression
workspaces disclose the effective range separately from the instrument range.

Changing string count, ordered tuning pitch classes, registered octave pitches
or register status, or configured fret count stops progression playback, resets
the transport to idle at beat zero, cancels scheduled sources, and invalidates
pending sample activations. Restoring a registered tuning requires a fresh Play
action. An unavailable plan cannot keep a running or paused transport. Ordinary
BPM, volume, guitar-sound, loop, and grip changes retain existing behavior when
the guitar configuration is unchanged.

### Expanded voicing policy

The shared generator also supports an opt-in `dynamic-chord-v2` search through
`searchExpandedChordVoicings(request, policy)`. Requests still use the global
guitar configuration. The policy limits voices, optional omissions, per-role
occurrences, bass, fret range, fretted span, open strings, internal string gaps,
family, and fingering. Formula-required roles, policy-required roles, and an
authored or requested bass cannot be omitted. An authored bass takes precedence
over a conflicting policy. Pitch-class-only tuning uses the lowest physical
sounding string as a bass proxy and never emits MIDI or register-dependent
families. Doublings record the roles sounded more than once, while the string
states give their exact counts and pitches.

| Family | Eligibility |
| --- | --- |
| Traditional open | Complete major/minor triad, at least four adjacent voices, at least one open string, all frets within 0–4 |
| Movable full | Complete chord, at least four adjacent voices, no open strings |
| Barre | A validated fingering that uses a barre |
| Power | A root/perfect-fifth formula, with repeated roles allowed by policy |
| Compact triad | Complete tertian triad, exactly three adjacent voices, fretted span at most three |
| Triad inversion | Complete tertian triad with a verified nonroot bass |
| Spread triad | Complete three-voice tertian triad spanning more than an octave in verified register |
| Drop 2 | Complete, four distinct voices of a tertian seventh chord; raising the bass an octave restores a close-position inversion with that note second-highest |
| Extended | At least one sounded ninth, eleventh, or thirteenth role |

A grip may belong to multiple families. Open-position eligibility describes
geometry and harmony, so it is wider than a fixed vocabulary of named grips.
The Drop 2 test follows the close-position derivation described by
[Berklee Online](https://online.berklee.edu/takenote/voice-leading-for-guitar/).
The engine assigns no CAGED labels.

Fretted span excludes open strings. The geometry envelope allows a maximum
span of three frets in positions 1–3 and four above that, further restricted
by policy. Fingering may use up to four distinct fretting fingers and one
index barre at the lowest fretted position. Barre endpoints must sound at
the barred fret. Intervening notes above the barre receive separate fingers;
open, muted, or lower-fretted strings invalidate a crossing. Geometry-only
results omit finger assignments. Ergonomics remain uncertain even after an
assignment, including stretches across strings and muting skipped strings.

Expanded search groups positions by their lowest positive fret, with a separate
all-open window. It prunes impossible tone coverage, voice count, doubling,
and internal gaps. The effective maximum is the lesser of policy, configured
fret count, and fret 24. Each window has a 6,000-node budget and contributes up
to 64 shortlisted results. The final limit is 16 by default and at most 32.
Ranking combines omissions, span, finger/barre complexity, gaps, and enabled
style preferences. Selection adds diversity by neck position, string set,
bass, register, family, and voice count. The result distinguishes an
unavailable policy, missing register, no match, or budget exhaustion. A result
is a bounded shortlist, not an exhaustive enumeration. No global cache is used.

Catalog details and Builder still use their existing compact voicings.

### Complete progression arrangements

`generateProgressionArrangements` accepts a resolved loop or sequence of two
through eight events, the global guitar snapshot, and an arrangement policy.
`createArrangementEngine` exposes the same on-demand operation with bounded
session caches. Results keep stable source and event identities, beat
durations, original and arranged chords, exact selected voicings, transitions,
limitations, and per-step search ranges and diagnostics. Successful results
are frozen snapshots. Timing metrics are separate from deterministic identity.

| Policy | Candidate eligibility and emphasis |
| --- | --- |
| Open position | Traditional-open family through fret 4, favoring lower positions and fewer fingers |
| Movable full | Complete adjacent closed grips, favoring consistent string sets and small position shifts |
| Validated barre | A validated barre at each step, with costs for barre width and position shifts |
| Compact triad | Complete three-voice compact triads, with emphasis on string sets and the upper voice |
| Smooth voice leading (mixed grips) | Any eligible expanded grip with verified register, with greater weight on matched MIDI movement, retained voices and the outer voices |
| Spread triad | Complete three-voice spread triads in verified register |
| Drop 2 | Four-voice Drop 2 seventh chords in verified register |
| Extended | Extended-family grips that sound their defining required tones, with costs for optional omissions and fretting complexity |
| Power | Authored root/perfect-fifth chords, two or three adjacent voices, at most one doubled root, and root bass unless a slash bass is authored |
| Power-chord reduction | The same power voicing rules after explicitly reducing the authored harmony |

Strict policies require a family match at every step. Required tones, chord
quality, defining extensions, and authored slash notes follow the shared chord
and voicing contracts. The reduction policy retains the spelling of each
root, the timing, and any slash note that is the root or perfect fifth. It
requires those tones to exist in the original chord. The result records all
removed tones and rejects a reduction that would require changing an authored
bass or adding a fifth. Processing an existing power progression leaves its
harmony preserved.

Registered grip voices are sorted by MIDI. An order-preserving match pairs
every voice on the smaller side to a subset of the larger, minimizing total
absolute semitone movement and preferring more exact MIDI matches on ties.
The transition cost combines matched mean movement, a six-semitone-equivalent
penalty per unmatched voice, retained notes, and movement of the actual bass
and highest pitches. Physical cost tracks position shift and sounding-string
changes separately. Per-grip costs include generator rank, fretting fingers,
barre width, omissions, and missing voices relative to the largest shortlisted
grip for that step. The costs use policy weights. This is a register and
geometry model. It does not track an individual finger or voice across more
than one transition, interpret suspensions or resolutions, or measure comfort.

The optimizer uses dynamic programming over bounded per-chord shortlists. For
each first grip it finds the least-cost complete path, including a closing
edge only for loops. The first result is optimal within that graph. The
remaining results are heuristic alternatives from other starting grips. Each
must differ from every retained result in at least half the steps, with a
minimum of two steps, based on four-fret regions, sounding string sets, verified
bass role and upper pitch, and barre extent. Up to four paths may be requested.

The first release covers all nine registered presets and the configured fret
limit through at most fret 24. Pitch-class-only tunings can yield physical grips
with an authored bass on the lowest physical sounding string. These results
carry no verified pitch order, MIDI transition scores or pitched audio. Smooth
voice leading, spread, and Drop 2 require register. A search can return a valid
result with truncation, a budget-complete empty layer with no eligible
arrangement, or an inconclusive truncated empty layer. Inconclusive misses
are not cached as absence. Even budget-complete results retain bounded
shortlists of grips.

An engine reuses equivalent chord requests within an operation. Separate
candidate and successful-arrangement LRU caches default to 64 and 12 entries.
Keys incorporate generator and policy versions, ordered musical data, and
the global string count, tuning pitch classes, register status and MIDI
pitches, and fret count. Derived results stay in memory.

Explorer identifies the collection and catalog progression in its path.
Its URL query owns `key`, `style` and one-based `alt`. Missing, duplicate or
invalid values fall back to the shared tonic at workspace entry, Smooth voice
leading, or alternative 1 as applicable. The workspace canonicalizes the
query without adding a history entry. Key and style changes add entries,
reset the playback selection to arrangement 1, and update the shared Redux
tonic from the URL. All available paths are displayed in engine order. An
ordinal outside the returned list defaults to arrangement 1 for playback and
retains the requested ordinal with a notice.
The ordinal can resolve differently when the guitar configuration changes.
Collection browsing uses `q`, `difficulty`, `genre`, `mood`, `framework`,
and `chords` in the URL. A workspace preserves the originating filter query
for its collection breadcrumb. Filters never participate in arrangement
generation or musical selection.

Explorer generates on demand with one bounded engine per browser tab.
Generation is scheduled after a paint opportunity and runs synchronously.
Changing the active source, key, style, or guitar invalidates the old result.
Playing another arrangement replaces `alt` using the existing paths. Explorer
renders each path with the shared chord diagram and passes the playing path's
steps to `buildProgressionAudioPlan`. One shared transport resets and cancels
pending sample activation when the arrangement or guitar configuration changes.
A row's Play action starts its path after that reset. A newly opened workspace
is idle.

Explorer improvisation guidance uses the authored tonal framework and resolved
chords at the URL tonic. A whole-progression scale must contain every authored
chord pitch, including defining extensions and slash basses. The framework takes
priority over related collections on the same tonic. A pentatonic option must
be a proper subset of the covering scale. Conventional blues changes can have
a blues phrasing suggestion even when the blues scale omits chord tones.
Chromatic changes can use a scale from the parallel key or a scale rooted on
the changed chord. Applied dominants use their target and altered tones when
choosing among supported collections. When no supported local choice fits,
the guidance falls back to chord tones. Consecutive authored events with
matching guidance are grouped in order.

Each distinct recommended scale and spelled tonic gets one read-only fretboard.
Its applicability keeps consecutive chord groups in authored order.
The shared note-position model projects that exact scale onto ordered guitar
tuning from fret zero through the configured last fret. It highlights the root
of the displayed scale and uses its spelled note names. Custom tunings need
only pitch classes. The authored framework remains a textual reference when it
is relevant to power chords.

Harmony-preserving grip choices, voicing omissions, instrument settings, and
playback controls leave scale guidance independent of arrangements. The
explicit power-chord policy uses the same reduction as the arrangement engine
when every chord can be reduced, with the original framework as tonal context.
Root-and-fifth chords alone provide no major or minor quality.

## Authored and resolved Practice tablature contract

Practice examples begin as immutable, reviewed six-string Standard E reference
scores rather than shapes or generated voicings. Every source example declares
its tuning, rhythmic grid, tempo, repetition count, events, accessible
description, and pitch scope. The source register follows the fretboard's
highest-to-lowest order: E4, B3, G3, D3, A2, E2. The source display labels are
`e`, `B`, `G`, `D`, `A`, `E` from top to bottom.

Every source score has one explicit resolution recipe. At render time a pure
resolver derives a new score from the shared Redux key, scale, string count,
and exact pitch-class tuning. The source events are never mutated. Scale
recipes preserve authored scale-degree order against the selected scale;
five-tone recipes use a stable scale subset; tonic-triad recipes use the
selected scale's tonic triad; tonic-transpose recipes preserve the authored
chromatic intervals. Chromatic coordination exercises preserve their sounding
pitches and remain intentionally independent of key and scale.

Resolved scores support 6-, 7-, and 8-string guitars. General exercises use
the highest six strings; low-register rhythm and chug recipes use the lowest
six strings so the selected instrument's bass string participates. The
resolver chooses a fret from `0` through `24` that produces the intended pitch
class in the selected tuning while preserving same-string articulation
direction. It derives the displayed pitch scope from the resolved events.

Registered preset tunings carry verified MIDI registers. Custom tuning edits
still resolve note-correct physical string and fret positions from their exact
pitch classes, but expose no MIDI register and explicitly label octave register
as unverified. Resolved Practice output must not infer an octave, bass, or
inversion from a pitch-class-only custom tuning.

Each score contains one or more 4/4 measures divided into quarters, eighths,
triplets, or sixteenths. `measureCount` defaults to one so existing scores keep
their original length. Notes and rests occupy explicit grid slots. A
simultaneous event groups its strings in one record; separate events cannot
share a start slot.
Practice frets may use open fret `0` through fret `24`, even though the main
fretboard grid begins at fret 1. `x` is a dead note, `PM` is a pitched
palm-muted attack, and `REST` is silence; those meanings are not
interchangeable.

The visible notation uses `h` for hammer-on, `p` for pull-off, `/` and `\` for
ascending and descending slides, `b` with a target fret for a bend, `r` for a
bend release, `~` for sustain or vibrato, arrows for pick direction, and `>`
for an accent. Hammer-ons, pull-offs, slides, and releases require a preceding
numeric fret on the same string. A bend target is one or two frets above its
source and remains on the same string.

Tonal examples declare an allowed pitch-class set. Executable verification
checks every source and resolved sounded fret and bend target against its set,
while chromatic coordination exercises declare their chromatic scope
explicitly. Resolution does not turn a Practice score into a fingering, barre,
or verified chord grip. A musical-context change during a session stops the
transport, resets Follow Along to the first event, swaps in the newly resolved
score, and is announced to assistive technology.

### Practice timing and metronome contract

Authored Practice events retain their notes, frets, rests, durations, and static
TAB positions. A score event's zero-based `at` value is its start slot, and its
positive `duration` is the number of authored score slots for which it remains
current. If a later event starts before an earlier event's duration ends, the
later authored start takes precedence; this preserves explicit re-attacks and
rests. Uncovered slots are deterministic silence with no current event; authors
should use explicit rest events whenever that silence is part of the exercise.
Grouped simultaneous notes remain one event.

The score subdivision is authored musical resolution and determines how slots
map to `exerciseBeat`. The user-selected metronome subdivision controls only
audible click density. Changing it never requantizes the score or changes note,
rest, hold, gallop, burst, or Follow Along timing. The authored timeline loops
at `measureCount * 4` beats, including any rest at the end of the score.

Pure helpers in `src/features/practice/timing.ts` define beat/audio-time
conversion, active-event selection, and metronome pulse planning. Beat one is a
structural metronome accent at beats `0`, `4`, `8`, and so on; it is separate
from authored note accents and does not imply note or reference-instrument
playback. The Web Audio transport and discrete current-event highlight derive
from this same beat model.

Count-in duration is a transport input, not an authored-score property or a
fixed engine invariant. Count-in enablement and exercise metronome enablement
are independent. Pausing preserves the exact authoritative exercise beat;
Resume may run a fresh configured count-in before continuing from that point.

## Verification

Run:

```sh
npm run theory:check
npm run progression:theory:check
npm run practice:audio:check
npx tsc --noEmit
```

`scripts/verify-theory.ts` is a Node `assert` suite. It checks representative
exact spellings, including B♯, C♭, and double flats; every scale triad,
seventh, and ninth formula across all supported tonics and scales; blues
I–IV–V harmony; chord-tone roles; Redux transitions; and available shapes
across the default 6-, 7-, and 8-string configurations in both fret views. It
also validates every progression's declared transpositions, Roman and chord
output, catalog uniqueness and source references, exact registered defaults,
custom-tuning register invalidation, and every current chord-and-tuning
context's non-empty generation, complete pitch/role membership, bounds, span,
registered bass, slash bass, string count, signature, and deterministic rank.
It also checks compact and pathological custom-tuning generation and
one-to-one routine-to-tab coverage, the
verified Standard E practice register, event and fret bounds, pitch-scope
membership, rests, bend targets, and same-string articulation direction for
every authored Practice example.

`scripts/verify-practice-audio.ts` checks deterministic beat and slot
conversion, beat-one accents, subdivision pulse plans, count-in configuration,
transport lifecycle, duplicate-start protection, cancellation, and tempo-change
rescheduling with an injected fake audio context.

The suite does not validate visual layout, browser interactions, accessibility
behavior, unmodeled finger assignments or barres, progression-wide ergonomics,
audible hardware output, or the production build.

## Deferred theory work (non-normative)

Progression-wide automatic voice-leading, register-aware custom-tuning entry,
curated common open/barre libraries, shell and omission/doubling policies,
verified fingerings, audio, and progression practice evaluation are not part of
the current Progression Lab contract.

## Sources

- [Progression Lab source and provenance ledger](./docs/PROGRESSION_SOURCES.md)
- [Open Music Theory: harmony in pop/rock music](https://openmusictheory.github.io/popRockHarmony.html)
- [Open Music Theory: pitches and enharmonic equivalence](https://openmusictheory.github.io/pitches.html)
- [Open Music Theory: scales and scale degrees](https://openmusictheory.github.io/scales.html)
- [Open Music Theory: accidentals and double accidentals](https://openmusictheory.github.io/basicNotation.html)
- [musictheory.net: minor and harmonic-minor construction](https://www.musictheory.net/lessons/22)
- [musictheory.net: diatonic triads](https://www.musictheory.net/lessons/43)
- [musictheory.net: diatonic seventh chords](https://www.musictheory.net/lessons/46)
- [Open Music Theory: chord symbols and extensions](https://viva.pressbooks.pub/openmusictheory/chapter/chord-symbols/)
- [Berklee PULSE: minor pentatonic to blues](https://pulse.berklee.edu/?id=4&lesson=7)
- [Berklee: five-position pentatonic and blues practice](https://online.berklee.edu/takenote/country-music-guitar-essentials-chicken-pickin-string-bending-and-more/)
- [Fender: major scales and the CAGED system](https://www.fender.com/articles/scales/major-guitar-scales)
- [D’Addario: guide to the CAGED system](https://www.daddario.com/blogs/guitar/guitarists-guide-to-the-caged-system)
- [Berklee Guitar Handbook: triads and common I–IV–V blues harmony](https://assets.online.berklee.edu/handbooks/berklee-online-guitar-handbook.pdf)
- [BYU–Idaho Fundamentals of Jazz Improvisation: fifth mode of harmonic minor](https://content.byui.edu/file/be14498b-aa3f-4b2a-b9e6-4fb3fdbd1d12/1/05%20Theory%202.pdf)

The cited sources establish the theory definitions and recognized guitar-system
categories. Fret Journey's tuning-aware shape algorithms are documented above
as explicit application conventions and are tested rather than presented as
copied proprietary diagrams.
