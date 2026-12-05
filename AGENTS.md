# Fret Journey Agent Notes

# Product Vision

Fret Journey is a premium desktop guitar-learning application centered around an interactive fretboard.

The application should feel closer to Linear, Raycast, Arc Browser and Vercel than a traditional music education website.

The goal is to create the best fretboard visualization experience available.

When multiple solutions are possible, prioritize:

1. Learning experience
2. Visual clarity
3. Simplicity
4. Consistency
5. Maintainability

## Product Scope

Fret Journey should help a player connect fretboard positions, scales,
intervals, chords, shapes, progressions, and practical playing. New features
should strengthen one or more of those relationships and reuse the shared
theory and fretboard model where appropriate. Do not turn the product into a
generic all-in-one music platform whose features are disconnected from learning
the guitar neck.

---

# Documentation Responsibilities

Keep these documents aligned with the implementation:

- `README.md` describes current user-facing capabilities, setup, and known
  limitations.
- `THEORY.md` is the normative music-theory and fretboard-shape contract.
- `AGENTS.md` records product direction, architecture, interaction contracts,
  workflow, and deferred work.

When theory behavior changes, update the shared helpers, `THEORY.md`, and
`scripts/verify-theory.ts` together. Do not document planned behavior as though
it already ships.

---

# Current Product State

The application currently supports:

- 15 tonic spellings across Major, Natural Minor, Minor Blues, Harmonic Minor,
  and Phrygian Dominant
- 6-, 7-, and 8-string presets with per-string pitch-class tuning
- nine registered 6-, 7-, and 8-string Standard, lowered-standard, and Drop
  tuning presets with exact high-to-low open-string MIDI pitches; manual
  per-string pitch-class edits deliberately return to unregistered custom state
- cyclic 12-fret and full 24-fret views
- mutually exclusive Notes, Scale Degrees, Intervals, and Chord Tones modes
- triads, seventh chords, and ninth chords
- explicit common I–IV–V harmony for Minor Blues
- tuning-aware 3NPS, CAGED, Pentatonic, and Blues Box patterns where valid
- named C, A, G, E, and D controls with ringed tonic-chord anchors
- route-backed Fretboard, progression-library, and progression-detail
  workspaces under a shared application shell
- persisted Graphite, Light, and Ember visual themes selected from the shared
  top-right header control on every route
- a route-backed Practice Library, focused Practice Session, and Session
  Complete flow covering a rotating Daily Mix plus eight focused technique
  categories and 43 structured playable examples resolved for their supported
  shared key, scale, string count, and pitch-class tuning contexts; centralized
  exercise constraints preserve composed interval identity, power-chord
  structure, articulation, and playable routes while leaving transferable
  technique drills broadly adaptable
- a URL-owned Rhythm → Riff Exercise Journey that reuses four existing Practice
  exercises, derives timed completion from the Web Audio transport, and stores
  only Journey-specific completed exercise IDs in versioned local storage
- a static catalog of 225 reviewed relative progression templates (223 distinct
  harmonic sequences) with search, filtering, compatibility ranking, and source records
- a searchable Explorer reference library of 500 distinct progressions across
  four collections, with expanded harmony and a verified six-string Standard E
  reference arrangement for every progression
- stacked, read-only improvisation fretboards below Explorer arrangements, with
  shared guitar tuning, scale-specific note names and roots, and distinct
  full-coverage, pentatonic, blues phrasing, and chord-specific options
- key-specific progression resolution for diatonic, borrowed, applied,
  suspended, added-tone, altered-root, and slash-bass chords
- registered default pitches for 6-, 7-, and 8-string guitars
- formula-independent dynamic diagrams containing every authored tone for all
  current scale and progression chords on 6-, 7-, and 8-string guitars
- pure musical-context analysis for scale degrees, resolved chord-tone roles,
  scale-color degrees, common tones, nearest pitch-class targets, chord
  transitions, and resolved progression steps
- a compact Fretboard Scale Identity and Note Roles presentation derived from
  the shared scale and pitch-class context model, plus descriptive previous-to-
  active common/leaving/entering tone summaries in Progression Detail
- a Progression Detail Harmonic Context view that keeps the selected scale
  visible while the manually focused step changes chord-root and chord-tone
  emphasis; selected physical voicings remain a separate view
- deterministic Smooth, Ascending, and Descending single-note chord-tone
  pathways in Progression Detail, derived from exact MIDI register and bounded
  physical positions for verified preset tunings; custom pitch-class-only
  tunings remain explicitly unavailable rather than receiving guessed octaves
- a URL-owned focused Improvisation Mode inside Progression Detail with manual
  chord stepping, three local objectives, active/next-chord targeting, common
  tones, and bounded directional approaches derived from resolved harmony;
  custom tunings retain pitch-class guidance without guessed register
- a URL-owned Progression Builder for exact absolute chords, 2–8-step local
  loop or sequence definitions, shared-context harmonic analysis, generated
  grips, voice-leading availability, and saved-only Improvisation handoff;
  authored definitions persist explicitly in versioned browser local storage
- a progression-detail voicing navigator preserving every returned compact
  grip by physical neck region, showing one primary grip at a time, with
  session-local selections remembered per chord step and reflected in the
  compact progression-shape strip
- audio-clock-synchronized catalog and local-builder progression playback using
  exact selected generated grips, authored beat lengths, looping, BPM, volume,
  and the shared Clean Electric, High-Gain Electric, and Acoustic presets

The shared shell exposes `/`, `/progressions`, `/progressions/[slug]`, and
`/practice` with real links and browser-history behavior. Fret cells and fret
markers remain visual output rather than selectable practice targets.

---

# Repository Map

- `src/app/page.tsx` mounts the main experience.
- `src/app/progressions/page.tsx` mounts the progression library.
- `src/app/progression-explorer/page.tsx` mounts the separate Explorer landing
  page. `src/features/progression-explorer/collections.ts` owns collection
  order, learning objectives and notes, and stable catalog ID references.
  Nested routes use collection and catalog IDs and retain the collection
  annotation when the same progression appears twice.
- `src/app/progressions/[slug]/page.tsx` resolves the URL-owned progression
  identity and mounts its workspace.
- `src/app/practice/page.tsx` mounts the guided daily-practice workspace.
- `src/app/layout.tsx` owns the root Redux provider shared by every route;
  `src/components/AppShell` owns the shared route surface, navigation, and
  theme-selector placement; `src/components/MusicalContextBar` owns the shared
  shell-level key, scale, guitar, and per-string tuning controls shown above
  Fretboard, Progression, and Practice content.
- `src/components/ThemeSelector` owns the native persisted theme control;
  `src/features/theme/themes.ts` owns theme IDs, parsing, storage, and the
  pre-hydration bootstrap.
- `src/components/Fretboard/Fretboard.tsx` composes the dashboard and renders
  the neck.
- `src/components/Fretboard/FretboardNeck.tsx` renders prop-driven all-tone or
  exact selected-voicing neck states, plus optional semantic pitch-class
  context supplied by Progression Detail.
- `src/components/ProgressionLibrary` and `src/components/ProgressionWorkspace`
  own the two progression experiences.
- `src/components/PracticeLab` owns the grouped exercise library, focused
  session layout, local session state, active graphical tab score, and simple
  completion flow.
- `src/helpers/musicTheory.ts` owns pitch classes, spelling, scale definitions,
  chord construction, and chord-tone roles.
- `src/helpers/fretboardHelpers.ts` owns guitar configurations, tuning and fret
  geometry, shape availability, and shape builders.
- `src/helpers/typesHelpers.ts` owns shared domain types.
- `src/lib/redux/slices/fretboardSlice.ts` owns user selections and reconciles
  dependent state.
- `src/lib/redux/slices/progressionLabSlice.ts` owns progression-only filters,
  sort, active step, selected voicing, and visualization choice.
- `src/features/progressions` owns relative chord formulas, resolution, URL
  validation, presentation, and catalog validation.
- `src/features/progression-builder` owns the absolute local progression model,
  narrow resolver, immutable step edits, validation, and versioned persistence;
  local progressions remain outside the static editorial catalog.
- `src/features/musical-context` composes scale and resolved-progression theory
  into pure note, chord-transition, and progression-context analysis.
- `src/features/improvisation` projects resolved progression and musical-context
  data into objective-specific pitch-class guidance without composing melodies.
- `src/features/voicings` owns formula-independent dynamic chord generation,
  request adapters, ranking, signatures, physical-location grouping, and
  accessible chart descriptions.
- `src/features/progression-arrangements` owns opt-in, on-demand whole-path
  grip selection, policy eligibility, transition scores, and bounded
  session caches. It consumes resolved steps and the global guitar snapshot.
- `src/data/progressionCatalog.ts` holds static templates outside Redux, while
  `src/data/progressionSources.ts` is the machine-readable source ledger.
- `src/data/explorer` owns original Explorer templates and the audited Lab reuse
  assignments. Collection listings pass lightweight metadata to the browser.
  Expanded templates stay on Explorer routes and share the relative resolver.
- `src/data/practiceRoutines.ts` holds typed routine copy and its visible
  research-source records outside Redux.
- `src/data/practiceTabExamples.ts` holds the 43 authored Standard E scores;
  `src/data/practiceExerciseMetadata.ts` owns their searchable genre,
  technique, difficulty, tempo, family, focus, and theory-context metadata;
  `src/features/practice/tablature.ts` owns their tuning, grid, event, pitch,
  articulation, notation, and accessibility types and helpers;
  `src/features/practice/recipes.ts` declares immutable transformation intent;
  `src/features/practice/resolvePracticeTab.ts` resolves context-specific scores.
- `src/features/practice/session.ts` owns derived session display helpers and
  the bounded tempo, subdivision, and instrument option contracts.
- `src/features/practice/timing.ts` owns pure beat, event-index, timeline, and
  metronome-pulse planning; `src/features/practice/audio` owns the headless Web
  Audio transport, TAB event conversion, and scheduler; `src/features/audio`
  owns the React-independent musical-event and multisample instrument engine.
- `src/features/progression-audio` owns generated-voicing-to-MIDI conversion,
  progression beat planning, and the headless Web Audio playback controller;
  `src/components/ProgressionPlayback` owns the shared catalog/builder controls.
- `docs/PROGRESSION_SOURCES.md` documents provenance, licenses, and the import
  boundary; `scripts/progression-pipeline` normalizes audited candidates
  offline without bundling raw datasets.
- Component SCSS is colocated; shared Sass variables and mixins live under
  `src/lib/styles`.
- `src/lib/motion.ts` owns the small shared presentation-motion vocabulary.
- `scripts/verify-theory.ts` is the executable domain and reducer contract.

`MaterialButton`, `MaterialContainer`, and the `Intervals` component alias are
not on the current main render path. Confirm a component is live before treating
it as product behavior or extending it.

---

# Design Philosophy

Act as both a Senior Product Designer and Senior Frontend Engineer.

If UI decisions are ambiguous:

- prioritize visual quality over matching existing implementation
- reduce visual noise
- prefer fewer controls over more controls
- use whitespace generously
- maintain strong visual hierarchy
- avoid generic UI patterns
- make every component feel intentionally designed

The application should feel modern, premium and polished.

---

# Visual Style

The visual language is inspired by:

- Linear
- Raycast
- Arc Browser
- Vercel

The design should use:

- modern dark theme
- soft neumorphism
- subtle gradients
- large rounded corners
- premium shadows
- smooth animations
- restrained glow effects

Avoid:

- Bootstrap appearance
- Material UI appearance
- Windows desktop styling
- heavy borders
- excessive gradients
- unnecessary glassmorphism

Less is more.

---

# Color System

The application ships three runtime themes: graphite-and-cyan `Graphite`, an
off-white-and-teal `Light`, and dark warm `Ember` with an orange accent. The
root `data-theme` attribute and semantic CSS custom properties in
`src/lib/styles/_themes.scss` must drive every live route and component. Do not
reintroduce fixed dark structural colors inside component Sass.

Each theme uses one primary interface accent. Purple shape overlays, green
CAGED anchors, scale degrees, chord-tone roles, compatibility states, and
Practice articulation colors are semantic learning colors rather than theme
choices. Preserve their functional distinction and provide theme-specific
contrast where required.

Avoid rainbow color palettes unless they communicate meaningful information.

If multiple colors are displayed simultaneously, there must be a functional reason.

---

# Layout

The interface should breathe.

Prefer:

- generous spacing
- large cards
- consistent alignment
- clear grouping
- predictable layouts

Use an 8px spacing system.

Typical spacing:

- 8
- 16
- 24
- 32

The Fretboard and Progression workspaces remain desktop-first. By default, the
document keeps an `1180px` minimum width and permits horizontal scrolling on
narrower viewports; the dashboard uses a 15-column grid and switches to 12
columns below `1350px`. `/practice` has a route-scoped responsive exception:
while Practice Lab is mounted, the document shell, primary navigation, library
grid, score, and session controls adapt to narrow viewports. Keep that override
conditional on Practice. The Explorer routes also have a route-scoped narrow
layout. Keep the desktop minimum on `/` and
`/progressions`.

---

# Components

Buttons

- rounded pills or rounded rectangles
- subtle gradients
- hover animation
- pressed state
- selected state uses accent color
- avoid sharp corners

Cards

- soft shadows
- subtle borders
- consistent padding
- rounded corners

Typography

- Inter or Geist
- clear hierarchy
- avoid oversized text
- prioritize readability

Animations

- 150–250ms
- ease-in-out
- subtle
- never distracting
- Use Motion through `motion/react` for reusable presentation transitions.
  Motion must never own musical timing, transport state, active-event
  calculation, or Web Audio scheduling.
- Prefer opacity and small transforms, respect reduced-motion preferences, and
  avoid animating high-frequency tablature nodes or state that is already
  synchronized by the Practice transport.

---

# Fretboard

The fretboard is the primary experience.

It should receive the highest design priority.

Optimize for:

- readability
- fast pattern recognition
- minimal visual clutter

Guidelines:

- only render active notes
- never render placeholder note circles
- use authentic guitar fret markers
- maintain consistent note size
- keep string and fret lines clean and subtle
- avoid decorative effects that reduce readability

The fretboard should remain easy to read even when displaying many notes.

Current fretboard conventions:

- the grid renders frets 1 through the selected 12- or 24-fret count
- open strings are represented by the tuning controls, not fret-0 cells
- fret markers are display-only
- scale shapes use the cyclic octave projection defined in `THEORY.md`
- CAGED anchor rings are form landmarks and remain visually distinct from
  chord-tone role styling

---

# Music Theory

Musical correctness always takes priority over UI convenience.

Rules:

- use 12-tone equal temperament
- separate pitch-class identity from display spelling
- preserve beginner-friendly enharmonic labels such as A#/Bb
- keep theory data-driven
- avoid duplicated music theory logic

Intervals, scales, chords, tunings and positions should all come from shared theory data.

Current ownership and terminology:

- `musicTheory.ts` is the source of truth for tonal spelling, scale formulas,
  tertian chord construction, and chord-tone roles.
- The shared theory helpers cover 14 analysis scale collections. The guitar UI
  and saved Builder context use the existing five selectable scales.
- The progression registry has 29 chord formulas. The 12 new extended and
  altered formulas resolve for theory analysis. Catalog and Builder authoring
  use the existing compact formula set. The opt-in expanded engine supports
  practical grips for the extended formulas where feasible.
- `fretboardHelpers.ts` is the source of truth for instrument layouts, fret
  positions, shape systems, and cyclic projection.
- `THEORY.md` defines the accepted musical and application-specific rules.
- “Chord Tones” means a pitch-class map across the neck, not a playable chord
  grip.
- “Selected Voicing” means only the exact strings and physical fret positions
  in one verified grip; it must remain unmistakable from “All Chord Tones.”
- “Shape” means a visualization pattern, not a finger assignment.

---

# Practice Lab

## Current Practice Behavior

- Preserve the primary flow `Practice Library -> Practice Session -> Session
  Complete`. The library groups nine technique categories and 43 authored
  exercises; it should feel like choosing a workout rather than configuring
  software.
- Practice selection and session controls are local and ephemeral. React owns
  the selected exercise and control preferences; the headless Practice audio
  engine owns the active transport timeline. Do not duplicate this state in
  Redux.
- Authored tabs remain immutable, verified six-string Standard E reference
  scores. A pure recipe resolver derives the displayed tab for the shared key,
  scale, 6-/7-/8-string guitar, and exact pitch-class tuning. Chromatic
  coordination recipes stay key-independent. Custom tunings must be labeled as
  octave-register-unverified rather than borrowing preset MIDI registers.
- Changing key, scale, string count, or tuning during a session must stop the
  transport, reset Follow Along to the first event, render the new resolved
  score, and announce the reset through an `aria-live` region.
- Start, Pause, and Resume control a transport-configured count-in (currently
  four beats), audible metronome, and looping current-event highlight. Web Audio
  time is the transport clock. Authored `at`/`duration` values and score
  subdivision control Follow Along timing; the selected metronome subdivision
  controls only click density without rebuilding or requantizing the TAB.
- The authored exercise duration initializes an editable local countdown. It
  derives elapsed time from the Web Audio transport, starts after count-in,
  pauses and resumes with playback, and pauses the transport at zero.
  Completion remains user-triggered and never implies performance scoring.
  Standalone completion is ephemeral; a valid Journey session records its step
  only after the configured transport time elapses and the player explicitly
  finishes it.
- Count-in and exercise metronome enablement are separate controls. The
  metronome synthesizes a distinct beat-one accent plus optional subdivisions;
  Clean Electric, High-Gain Electric, and Acoustic Guitar playback schedule the
  resolved TAB on the same Web Audio timeline and have an independent mute and
  volume control.

## Practice Design and Interaction Principles

- In the session, prioritize the current exercise, readable graphical
  tablature, active event, editable practice timer, tempo, and primary transport
  action. Settings and the compact pattern diagram stay secondary.
- Keep idle, playing, paused, and completed states visually and semantically
  distinct. Completed is a separate screen; it is not another transport status.
- Keep Practice consistent with Fret Journey's premium theme-driven visual
  language: generous spacing, restrained emphasis, soft depth, large rounded
  surfaces, high-contrast type, and glow only for active or important elements.
- Communicate past, current, and upcoming score states through position, shape,
  contrast, and text as well as color. Keep notation readable while the current
  fret, pattern-position marker, and direction update.
- Keep Follow Along discrete: highlight only the current grouped note or rest,
  fade played events, and leave upcoming events neutral. Presentation effects
  must not determine musical timing.
- Preserve native keyboard operation, visible focus states, semantic control
  labels, screen-transition focus management, a focusable horizontally
  scrollable score, and reduced-motion behavior. Do not add custom keyboard
  shortcuts without an explicit interaction design.
- Practice is the route-scoped responsive exception. Activate its root and
  shell overrides only while `.practiceLab` is mounted, keep every library and
  session control reachable, and stack the control rail below the score on
  narrow screens. `/` and `/progressions` retain their desktop canvas.

## Practice Audio Architecture

- `src/features/practice/timing.ts` owns pure beat/event-index conversion and
  pulse planning. Both the current-event highlight and scheduled clicks derive
  from that beat axis and the same selected subdivision.
- `PracticeMetronomeEngine` has no React imports. It owns the Web Audio timeline
  and schedules metronome clicks and multisample notes in one short look-ahead
  window against `AudioContext.currentTime`; its timeout only wakes the
  scheduler and is not the musical clock.
- The shared multisample engine accepts MIDI pitch, audio start time, duration,
  velocity, articulation metadata, and simultaneous notes without depending on
  Practice or Progression domain models. Practice converts resolved TAB;
  Progression playback converts selected generated grips with verified MIDI
  register and excludes muted strings.
- React samples transport snapshots with `requestAnimationFrame` for visual
  presentation. It does not advance musical time and avoids rerendering when
  the visible phase, active event, and count-in value have not changed.
- Audio context creation/resume stays inside Start or Resume user gestures.
  Pause, exercise changes, manual completion, unmount, and tempo or pulse-plan
  changes cancel queued sources. A generation guard prevents stale activations
  and duplicate schedulers under React Strict Mode.
- Count-in length is supplied at the transport boundary. Count-in enablement and
  exercise metronome enablement remain independent; the current UI defaults to
  a four-beat count-in without making four beats an engine invariant.

---

# Interaction Contracts

- Notes, Scale Degrees, Intervals, and Chord Tones remain mutually exclusive.
- Selecting a chord or changing chord size enters Chord Tones mode.
- Chord Tones highlights every matching pitch class across the rendered neck;
  it must not imply that every highlighted note belongs to one physical grip.
- Clicking the currently open shape-system control closes it. Do not add a
  separate redundant visibility switch.
- Reconcile shape availability after key, scale, fret count, string count, or
  tuning changes. If the active system becomes invalid, use the first valid
  system, reset to shape 1, and leave the overlay closed.
- Changing string count resets to that configuration's default tuning.
- Tuning arrays run from highest string to lowest string.
- Only one string-tuning selector opens at a time. Selecting a pitch class must
  mark it, update the string, and close the selector.
- Keep CAGED anchors independent from chord-tone opacity and styling.
- Preserve `aria-pressed`, `aria-expanded`, `aria-live`, visible labels,
  keyboard focus, and reduced-motion behavior when changing controls.
- Use real Next.js links and `aria-current="page"` for the main Fretboard,
  Progressions, and Practice navigation; do not replace route navigation with
  tabs or a modal.
- Keep the native Theme selector outside the primary navigation. Theme state is
  local UI preference, not Redux domain state: validate stored values, apply
  `data-theme` before hydration, persist only the selected theme ID, retain the
  choice across every route, and preserve a visible label and focus ring.
- Redux owns shared key, scale, string count, exact tuning, registered tuning,
  and fret count. The pathname owns progression identity; never duplicate a
  selected progression ID in Redux.
- Progression voicing choices are ephemeral and keyed only by the authored step
  ID. Preserve one selected signature per step, clear the map when detail state
  resets, and make the large chart, exact-position neck, and overview use those
  selections without storing the progression slug in Redux.
- Expose every alternative returned by `dynamic-chord-v1` in the progression
  position explorer. Group them by physical Open/1–4/5–8/9–12 neck regions,
  retain exact signatures and full fret ranges, and call them generated compact
  grips rather than every possible guitar fingering.
- Detail URLs accept validated `key` and `scale` parameters. On direct load,
  valid URL context takes priority over in-memory Redux context and defaults;
  invalid values are rejected safely.
- Authored progression chord formulas are independent of the global Triads,
  7ths, or 9ths selection.
- Progression steps may open a generic active-chord reference on the main
  fretboard. Do not force borrowed, applied, or altered chords through
  `selectedChordDegree`.
- A pitch-class tuning edit preserves the tuning but invalidates exact register
  unless it exactly restores the selected configuration's registered default.
- Pitch-class-only custom tunings still generate from their actual edited string
  pitch classes. They must not borrow a standard-tuning diagram or claim an
  exact bass/inversion without registered octaves.

---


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

# Current Boundaries

- Default 6-, 7-, and 8-string tunings have registered MIDI pitches. Custom and
  re-entrant tunings edited through the pitch-class UI remain deliberately
  unregistered because octave inference would be ambiguous.
- `dynamic-chord-v1` generates complete three-, four-, and five-tone diagrams
  from chord notes rather than formula IDs. It includes open strings, searches
  all string subsets through fret 12, prefers a maximum four-fret span, and
  introduces no omissions or doublings. Only custom tunings without a compact
  result may use the wide fallback through eleven frets. Fingerings and barres
  are not invented.
- The expanded `dynamic-chord-v2` policy is an opt-in engine API with a fret-24
  ceiling, explicit omission/doubling limits, conservative finger assignments,
  family checks, and bounded diversity selection. Its consumers must use the
  global guitar snapshot and handle unavailable or incomplete search results.
  Catalog and Builder use the legacy compact policy.
- The arrangement engine selects complete paths within expanded candidate
  shortlists. It preserves authored harmony except under the explicit
  power-chord reduction policy. Explorer renders all returned paths with the
  shared diagrams, with one active path in the shared playback transport.
  Guitar configuration is global and playback selection is URL-owned.
  Lab and Builder use compact grips.
- Progression detail exposes all alternatives returned by the generator and
  remembers a selected signature per chord step for the current session. The
  24-fret neck does not imply 24-fret generation; upper-neck generation beyond
  fret 12 remains unsupported.
- Progression detail and the local builder play exact selected generated grips
  through the shared guitar presets. Authored step beat lengths define chord
  changes; Web Audio time owns playback and Follow Along. Custom tunings without
  registered octaves remain explicitly unavailable for pitched playback.
- Practice content remains a curated guided-routine library. Its durations,
  clean-tempo rules, success criteria, musical prompts, health note, and
  external research links remain instructional copy. The current session has a
  looping current-event highlight synchronized to its local tempo and selected
  subdivision, an editable transport-synchronized countdown, a metronome, and
  optional selectable guitar playback of resolved TAB. The TAB sequence
  remains visually static. It still has no backing track, automatic
  completion, analytics, accounts, or cloud synchronization. Rhythm → Riff
  persists only completed Journey exercise IDs in local storage. Its first
  audio layer uses one scheduled Web Audio transport for the synthesized
  metronome and curated CC0 guitar multisamples.
- Authored Practice tablature is a verified immutable Standard E reference
  library, not generated shape, fingering, barre, or voicing data. Pure recipes
  resolve its pitches and physical frets for the current context. Source and
  resolved pitches, rests, string/fret bounds, bend targets, and same-string
  articulations follow `THEORY.md` and `scripts/verify-theory.ts`.
- Practice Lab and the Explorer routes support narrow screens. The
  Fretboard and Progression workspaces retain their deliberate desktop canvas.
- Free-form Practice coaching remains pedagogical copy. Structured authored
  tablature crosses the theory boundary and must keep its data model,
  `THEORY.md`, and executable checks aligned whenever pitches, tunings, frets,
  rhythm grids, or articulations change.
- Every current triad, seventh, ninth, suspended, added-tone, sixth, and
  slash-bass chord receives a complete generated diagram. Shell reductions,
  omission-based alternatives, curated common-shape libraries, fingerings, and
  barre metadata remain unsupported.
- CAGED is available only for Major and Natural Minor when the highest six
  strings retain standard-tuning intervals. Extra bass strings on 7- and
  8-string instruments are outside the named CAGED form.
- Harmonic Minor and Phrygian Dominant expose 3NPS only. Minor Blues exposes
  Blues Boxes only.
- There are no drums, backing tracks, progression
  trainer, general practice-history tracking, practice scoring, account system,
  E2E runner, visual-regression suite, or CI workflow. Local persistence is
  limited to theme preference and Journey-specific completed exercise IDs.

---

# Engineering

Keep business logic outside React components.

Prefer:

- reusable components
- reusable hooks
- reusable utility functions
- typed data models
- CSS variables
- composition over duplication

Avoid unnecessary dependencies.

Do not rewrite working logic solely for visual changes.

---

# Code Quality

When improving UI:

- reuse existing components first
- keep files organized
- avoid duplicated CSS
- avoid unnecessary abstraction
- keep naming consistent

If an existing solution can simply be improved, prefer refinement over replacement.

---

# Backlog

## Expanded Voicings and Progression Training

Progression browsing and complete formula-independent dynamic chord diagrams
now ship. The following remains future work:

- Expand Explorer’s educational content and present retained common voices
  and movement data where useful.
- Add Learn/Recall progression-training interactions only after the voicing
  foundation is verified.
- Add curated common open/barre vocabulary, finger assignments, and barres only
  after verification.
- Treat shell and omission-based alternatives as later stages with explicit
  required-tone, omission, and doubling rules.
- Add a deliberate registered-pitch workflow before supporting custom or
  re-entrant tuning diagrams.
- Keep dedicated articulation recordings beyond the deterministic Phase 2
  processing, custom strumming, AI suggestions, favorites/history, accounts, cloud
  persistence, practice scoring, and song associations deferred.

Do not implement this remaining backlog until the user explicitly reopens it.

---

# Validation

For theory, tuning, chord, reducer, or shape changes:

1. Run `npm run theory:check`.
2. For Practice transport/audio changes, run `npm run practice:audio:check`.
3. Run `npx tsc --noEmit`.
4. Run focused Biome checks for touched files.
5. Run `npm run lint` and distinguish new failures from the known baseline.
6. Run `npm run build` before major handoffs when feasible.
7. Visually verify the relevant 12/24-fret and 6/7/8-string states for UI work.
8. For Practice responsive changes, verify direct load and client navigation
   into and away from `/practice` at narrow and desktop widths. Confirm `/` and
   `/progressions` retain the `1180px` canvas and browser history does not leave
   Practice-only root or shell styles active.
9. For theme changes, verify Graphite, Light, and Ember on `/`, `/progressions`,
   one progression detail, and `/practice`; check reload persistence, native
   selector keyboard/focus behavior, semantic visualization contrast, and that
   saved Light applies before the first rendered frame.

Never run `npm run build` concurrently with `npm run dev`; both write to
`.next`. Domain checks do not prove browser interaction, accessibility, or
visual correctness. Report every unverified validation layer explicitly.

Current verified baseline as of 2026-09-26:

- `npm run theory:check` passes for 15 tonics, 5 scales, 1,395 scale chords,
  4,770 shape/tuning combinations, 225 progression templates, 14,475 resolved
  progression events, and all 47,610 scale/progression chord-and-tuning contexts
  with 761,718 validated generated voicings, plus 43 authored Practice tabs and
  7,248 compatible registered Practice-resolution contexts.
- `npx tsc --noEmit` passes.
- Focused Biome checks pass for the touched Practice resolver, context bar,
  session, tablature, and theory-suite files.
- `npm run lint` reports the existing untouched baseline of 7 formatting or
  semantic errors and 2 import warnings.
- Live Chrome verification passes for Practice direct load, URL/back behavior,
  transport reset on context change, 7-string and custom-tuning resolution,
  and the Graphite, Light, and Ember context bar at desktop width.
- `npm run build` was attempted without a development server but stalled during
  optimized compilation without emitting an error and was stopped; the local
  Next 15.5.3 CLI rejects `--webpack` as an unknown option.
- Narrow-screen, progression-diagram, and full visual-regression inspection
  remain unverified.

If validation fails because of unrelated baseline, sandbox, or experimental
files, report the issue instead of modifying unrelated code.

Phase 5 verification on 2026-11-28 passed the Explorer, progression, theory,
and audio checks and the Turbopack production build. The Builder route has a
local Suspense boundary for its URL search parameters. Production Chrome
checks exercised Explorer URL restoration, shared guitar changes, playback
state, responsive layouts and themes, and Builder save and reload.
