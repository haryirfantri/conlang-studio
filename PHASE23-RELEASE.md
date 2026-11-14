# Phase 23 canonical catalog release

2026-11-11. Promotes the user-approved Phase 23 isolated HTML to the existing Site.
Baseline and rollback source: 6895dc53179473784dfb14d9e7fdf09513758b1c (Version 37).

## Scope
- Same 1,191 supplied preview records: 1,127 lexical, 31 grammar, 33 design references.
- 1,158 selectable concepts; independent 95 lexical and 11 grammatical Core pools, both enabled by default as in the reviewed preview.
- Extracted inline scripts to the existing vanilla JS architecture; restored production CSS asset references and the existing IPA font.
- Fixed bank-to-Lexicon fallback when a linked catalog entry has no prescribed word class. Explicit project classes remain authoritative.
- Replaced misleading inactive/reference and related-design-reference labels.
- Alternate-label/domain browsing integration and editorial scope decisions remain pending; no extra merges or catalog rewrites.

## Fresh-start boundary and rollback
The user deleted the previous language and approved this preview as the new live version.
The release uses localStorage `conlang-studio-canonical-v1` and IndexedDB `conlang-studio-canonical-recovery`, rather than reading or overwriting old project data.
The old `kedimensian-conlang-v1`, old `conlang-studio-recovery` checkpoints, and isolated preview keys remain untouched. Return to Version 37 to access old recovery records. Exported legacy backups require a separately reviewed concept migration; unknown links are rejected, never silently cleared.
The isolated HTML attachment remains unchanged. Test words exist only on the local preview origin, not in deployed assets.

## Build and checks
Pinned package-lock: Tailwind CSS / CLI 4.3.5, Flowbite 4.0.2, esbuild 0.28.2.
Build: `npm run build`; tests: `npm test` (22 scripts).
Updated six retired-catalog fixtures to canonical IDs, new pool sizes and the new workspace key; kept behavioral checks for atomic imports, pairing, rich sense preservation, quotas, stale targets and relationships.
Import tests assert preservation of previous-key bytes throughout. Transfer tests cover missing and custom word classes.

Browser QA: isolated Chrome preview, canonical search, First person -> create fa with IPA -> save -> reload -> Lexicon and coverage, all nine navigation destinations (including Orthography). Desktop visual spot check.
Not repeated for this release: five-width responsive matrix, screen readers, Safari/Firefox, full keyboard suite, interactive legacy migration, and full browser import/export. These are not claimed as passed.
Workbook attribution is preserved; external redistribution terms remain unverified as disclosed in the reviewed preview.
