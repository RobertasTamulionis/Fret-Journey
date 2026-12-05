# Progression source and provenance ledger

Retrieved and reviewed: 2026-08-21.

This ledger distinguishes sources that shaped the editorial method from data
that was actually ingested. The initial production catalog contains 225
original Fret Journey theory templates. It does not claim statistical
frequency, song association, or direct extraction from any third-party corpus.
Raw source archives, song titles, artists, lyrics, and complete charts are not
included in the application bundle.

## Explorer expansion, 2026-11-28

`fret-journey-explorer-editorial-2026-11` credits 290 independently authored
harmonic definitions, titles and short descriptions. The four source files
under `src/data/explorer/` declare each sequence and its explanation
individually. They use common theory vocabulary and the existing formula
registry. This edition used no imported corpus, commercial book, song chart
or third-party prose. The entries are marked `reviewed` for project editorial
review. There was no independent external musical review.

The audit assigned 210 of the 225 Lab records to Explorer by their musical
function. The 15 exclusions and category exceptions are recorded in
`src/data/explorer/reuse.ts`. Two exclusions are timing variants of retained
harmonies, Short Rhythm Turnaround and Relative Minor Two Five. The rest are
overlapping excerpts or examples with a more differentiated counterpart.
The compact Lab catalog retains all 225 records.

| Collection | Reused primary | New primary | Primary total | Memberships |
| --- | ---: | ---: | ---: | ---: |
| The Classics | 61 | 64 | 125 | 125 |
| Minor & Emotional | 57 | 68 | 125 | 125 |
| Rock & Metal | 40 | 110 | 150 | 151 |
| Advanced Harmony | 52 | 48 | 100 | 100 |
| Total | 210 | 290 | 500 | 501 |

Axis Four retains its secondary Rock & Metal placement and collection note.
The contents total 500 editorial records, 500 rhythmic identities and 500
harmonic identities in Explorer. Across both editions there are 515 editorial
and rhythmic records and 513 harmonic identities. Lab's two timing variants
are included in those whole-library totals.

Primary-entry distribution:

- Difficulty: 164 beginner, 253 intermediate, 83 advanced.
- Framework: 204 Major, 139 Natural Minor, 51 Harmonic Minor, 23 Phrygian
  Dominant, 21 Phrygian, 20 Dorian, 19 Minor Blues, 10 Mixolydian, 8 Melodic
  Minor, 5 Lydian.
- Chord events: 23 two, 76 three, 236 four, 99 five, 46 six, 14 seven, 6 eight.
- Genre and style tags: jazz 52, cinematic 46, songwriting 45, minor-key 30,
  modal 29, pop 28, indie 27, turnaround 26, voice-leading 24, blues 19,
  folk 18, punk 18, heavy metal 16, melodic metal 16, foundations 15,
  cadence 15, rock 15, modal-interchange 15, classical-color 15,
  pedal-harmony 15, score 15, storytelling 15, tonicization 14,
  functional-harmony 14, gospel 14, rnb 14, traditional 14, riff-harmony 14,
  chromatic-mediant 13, color-harmony 13, acoustic 12, classic rock 9,
  thrash 9, circle 9, metalcore 8, hard rock 5, alternative rock 5,
  progressive metal 5, soul 5, grunge 4, alternative metal 4, modern metal 4,
  atmospheric metal 4, cinematic metal 3.
- Mood tags: dramatic 64, resolved 44, anthemic 38, tense 37, warm 32, dark 31,
  driving 30, bright 29, reflective 27, open 25, fluid 25, earthy 24,
  atmospheric 22, melancholic 17, restless 17, formal 15, immediate 15,
  bittersweet 15, surprising 15, hypnotic 15, cinematic 15, propulsive 14,
  uplifting 14, exotic 14, upbeat 14, sophisticated 14, forward-moving 14,
  uncanny 13, expansive 13, aggressive 12, flowing 9, inevitable 9, suspended
  8, luminous 5, unsettled 5.

Tags can overlap, so their totals can exceed 500.

The audit prioritized open gaps in power-chord phrasing, chromatic and
Phrygian rock harmony, melodic minor, and extended and altered dominants.
New harmonic identities were checked against all 225 legacy records, including
excluded records. Editorial checks also compared similar short forms:
short circle excerpts were omitted in favor of fuller statements, and
closely related cadences were retained where a distinguishing bass line,
defining extension or different destination gives the player a useful
comparison. Genre tags suggest musical applications. They make no claims
about historical prevalence or about a progression constituting a riff.

The reference guitar is six-string Standard E, 24 frets, in A. Full-library
verification uses Power for all-power progressions and Smooth voice leading
for the other progressions. It requires original harmony, required tones,
authored bass and timing. See `npm run explorer:library:check` for the
complete arrangement pass and its representative tuning checks.

## Production catalog sources

### `fret-journey-editorial-2026-08`

- Type: original editorial theory templates.
- Version: Progression Lab initial catalog, 2026-08-21.
- Authors: Fret Journey project contributors.
- Allowed use: production catalog formulas, original names, explanations,
  categories, and discovery tags.
- Review: every entry is typed, normalized, deduplicated, and resolved through
  every declared tonic by `npm run theory:check`.
- Checksum: not applicable to an external artifact; the catalog is versioned
  with the application source.

### `open-music-theory-pop-rock-2022`

- Canonical URL: <https://openmusictheory.github.io/popRockHarmony.html>
- Repository pin:
  <https://github.com/openmusictheory/openmusictheory.github.io/commit/a907aa015f7ec54b925ddb070d2d36aecd0dc705>
- Version: rendered 2022 chapter; repository snapshot
  `a907aa015f7ec54b925ddb070d2d36aecd0dc705`.
- License: CC BY-SA 4.0.
- Creator/publisher: Open Music Theory / Hybrid Pedagogy Publishing.
- Catalog use: theory reference for canonical pop/rock harmonic families only.
  Fret Journey's titles and explanations are original and do not adapt the
  chapter's prose.
- Required attribution if text is adapted later: credit, source and license
  links, change indication, and ShareAlike compliance.
- SHA-256: not recorded because no page snapshot or repository archive is
  copied into this release.

## Approved statistical inputs, not yet ingested

### `mcgill-billboard-2.0`

- Canonical URL:
  <https://ddmal.ca/research/The_McGill_Billboard_Project_%28Chord_Analysis_Dataset%29/>
- Artifact: `billboard-2.0-salami_chords.tar.xz`, the complete phrase-aware 2.0
  archive. Version 2.0.1 applies to the LAB/MIREX exports, not this full
  structured archive.
- License: CC0.
- Requested citation: Burgoyne, Wild, and Fujinaga, *An Expert Ground Truth Set
  for Audio Chord Recognition and Music Analysis*, ISMIR 2011.
- Allowed future use: anonymous two-to-eight-event phrase/section windows,
  normalized into relative harmony and counted once per distinct source work.
- Transformation rule: strip song and artist metadata from shipped output;
  exclude ambiguous keys and modulation-heavy samples; deduplicate repeated
  sections.
- SHA-256: pending. The official page does not publish a digest. If ingested,
  hash the exact XZ artifact locally and record it before extraction.

### `rock-corpus-2.1`

- Canonical URL: <https://rockcorpus.midside.com/index.html>
- Harmonic format: <https://rockcorpus.midside.com/harmonic_analyses.html>
- Artifact: <https://rockcorpus.midside.com/versions/rock_corpus_v2-1.zip>
- Version: 2.1.
- License: CC BY 4.0.
- Creators: Trevor de Clercq and David Temperley.
- Required attribution: creator credit, source and license links, and a notice
  describing normalization and anonymization.
- Allowed future use: expert Roman-numeral evidence. Two independent analyses
  of one work must not be counted as two distinct source works.
- SHA-256: pending. No official digest was found; hash the exact 2.1 ZIP before
  extraction if it is ingested.

## Excluded until a subset-level audit

### `choco-1.0.0`

- Repository: <https://github.com/smashub/choco>
- Release: <https://github.com/smashub/choco/releases/tag/v1.0.0>
- Pin: `v1.0.0`, commit
  `f7dd3ee5670d367b57b412d640cc396e57c1b4ea`.
- License: generally CC BY 4.0, but several partitions are
  CC BY-NC-SA 4.0 and upstream rights vary.
- Policy: never ingest wholesale. Any future adapter needs an allowlist,
  ChoCo attribution, upstream attribution, and a recorded transformation.
  iReal Pro, Real Book, Chordify, noncommercial, and unclear subsets are
  excluded from this project.
- SHA-256: pending because the release archive is not consumed.

### `when-in-rome-1c61fe4`

- Repository: <https://github.com/MarkGotham/When-in-Rome>
- Pin: commit `1c61fe41b8c2910296d7d2bcbf6476c7c1f2fe35`.
- License: repository-original work is CC BY-SA 4.0; converted corpora retain
  varying upstream licenses.
- Policy: excluded from automated ingest. A future inclusion must record both
  this commit and the exact upstream corpus, analyst, version, license, and
  eligible files.
- SHA-256: pending because no subcorpus is consumed.

## Voicing reference, not consumed

### `chords-db-0.4.0`

- Repository: <https://github.com/tombatossals/chords-db>
- Tagged pin: `v0.4.0`, commit
  `921beeaffdf1d98774b2f422e4275d7300682837`.
- License: MIT, copyright 2016 David Rubert.
- Policy: optional seed/reference only. No data is reused in this release. Any
  future reuse must retain the MIT notice and independently verify pitch
  content, string orientation, registered bass, inversion, span, fingers, and
  barres. Finger and barre claims are never trusted implicitly.
- SHA-256: pending because the tag archive is not consumed.

## Reproducible import policy

Before a statistical source can affect the production catalog:

1. Download the exact pinned artifact into a local, ignored staging directory.
2. Record its locally computed SHA-256 beside this ledger.
3. Preserve source work identity only during deduplication and frequency
   counting; never emit it to the production catalog.
4. Extract phrase/section windows of two to eight harmonic events.
5. Normalize key, mode, degree alteration, formula, inversion, duration, and
   applied function into the typed Progression Lab schema.
6. Exclude ambiguous tonics and modulation-heavy windows.
7. Deduplicate repeated sections inside each work, then canonicalize equivalent
   loop rotations across works.
8. Count frequency once per distinct work, rank candidates, and require an
   editorial review with an original name and explanation.
9. Run exhaustive declared-tonic resolution and source-reference validation.
10. Keep raw archives and intermediate work metadata out of the production
    bundle and repository.

The initial release stops before step 1 for external corpora. Its catalog is
therefore accurately described as editorially authored and source-informed,
not corpus-mined.
