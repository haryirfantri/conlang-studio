# Version 45 — consistent table browsing

Date: 12 November 2026 (Asia/Jakarta). Baseline: saved v44, commit `1f7926b22522ff036c84af0ccb83a017f9920a2c`. Save-only preview; production publication and real workspace changes are outside this task.

## Changes

- Concept labels in Catalog and Priorities & coverage use regular-weight monospace at the surrounding cell size. Removed the inherited oversized first-cell serif treatment in those tables. Long definitions still wrap naturally; no content is clipped or forced into identical row heights.
- A shared pagination component supplies First / Previous / current page / Next / Last, validated numeric Go to page (Go button or Enter), and 25/50/100 rows per page. Controls sit above the table and outside horizontal scrolling.
- Catalog and priorities retain their complete-data filter → search → stable sort → page pipeline. Lexicon now uses the same top controls (50 by default, replacing its former 40-row Previous/Next-only pager).
- The shared table enhancer applies pagination to other record tables when they contain more than 25 rows: Morpheme bank, batches, snapshots, exclusions, generated-form tables, review queues/history/drafts, linked senses/relationships, recovery/history/comparison tables, phonology and frequency record tables. Smaller tables stay compact without a visible pager. Manually managed record tables such as proposed pairings and base mappings receive pagination without unwanted extra sorting/search controls.
- Structural IPA reference matrices remain whole: their row/column relationships are not interchangeable record lists. Owned Catalog/Priorities/Lexicon tables opt out of generic pagination, avoiding two pagers.
- Generic tables retain off-page rows/inputs in the DOM, hidden from view, so existing editors and bulk-selection contracts retain all values. Search/sort use every workflow-eligible row before slicing. This is browsing pagination, not DOM virtualization. Semantic/Lexicon record renderers continue to bound rendered rows.
- Selected rows persist across pages. Counts explicitly disclose off-page or filtered selections; select-visible applies to the current page. Existing bulk action previews/checkpoints remain.
- Page controls are view-only, excluded from dialog draft comparison and detached from enclosing editor forms. Enter/Go does not submit the editor. Invalid off-page editor fields are revealed on their appropriate page for native validation.

Changed files: `dist/table-pagination.js` (new shared component), `dist/paged-table.js`, `dist/table-controls.js`, `dist/semantics-section.js`, `dist/lexicon-view.js`, `dist/workflow-controls.js`, `dist/list-removal.js`, `dist/addition-review-ui.js`, `dist/edit-safety.js`, `dist/ipa-inventory.js`, `dist/index.html`, `styles/atelier.css`, compiled `dist/atelier.css`. No package, lockfile, hosting or linguistic storage-schema changes.

## Executed evidence

| Check | Result | Evidence |
|---|---|---|
| Recoverable baseline | PASS | v44 source tar archive created and listed; protected files successfully read back from the archive. Saved v44 remains the rollback commit. |
| Protected logic | PASS | 9 core engine/catalog/proposal/persistence/recovery files byte-identical to v44, including workspace-core, workspace-backup, recovery, semantics, morphology, assignment-frequencies, lexical-suggestions, concept-suggestion-profiles, studio-core. |
| Regression tests | PASS | All 28 `npm test` suites, including existing 1,158-record pagination union/filter/sort/clamp/immutability checks. |
| Build and syntax | PASS | Production docs/CSS/JS build completed. Modified pagination/enhancer scripts parse; `git diff --check` clean. Dependencies unchanged: Tailwind 4.3.5, Flowbite 4.0.2, esbuild 0.28.2. |
| Concept typography | PASS | Actual computed catalog label 14px, adjacent cell 14px, label weight 400, monospace stack. Pager geometry above table. |
| Catalog direct entry | PASS | Entered 20 and pressed Enter → Page 20 of 24. Standalone later entered 12 + Go → Page 12 of 24. |
| Lexicon fixture | PASS | Imported an isolated test language with 125 entries through standard Add as copies. Page 3 started qa101 and displayed 25 entries. Search qa001 found 1 match across all 125. |
| Morpheme bank fixture | PASS | 125 bank rows: selected 50 on page 1, jumped directly to page 3 (25 visible, first qa101); count disclosed all 50 off-page selections. Descending sort across the complete bank began qa125. Search qa125 produced one visible row. |
| Editable off-page values | PASS | 68 base mappings: changed first-page spelling p → changed-first and last-page p60 → changed-last; saved while on last page; after reload, both values were retained. All inputs remained available to the save handler. |
| Invalid page/editor independence | PASS | Requested page 999 of a 2-page mapping table: stayed on page 2. Saving mappings still succeeded; invalid view controls did not become editor form constraints. |
| Pairing preview | PASS | Generated the permitted maximum batch of 50. Switched proposed pairings to 25/page, Go to page 2 → 25 visible of 50 total. Filtered to Meaning draft · 0 → page 1 of 1. Canceled; no false unsaved-content confirmation. |
| Generated table view | PASS | Generated 50 forms and switched results to Table; shared controls present through the generic enhancer. No generation algorithm changes. |
| Responsive module smoke | PASS | All nine routes at 320, 375, 768, 1024 and 1440 = 45 checks. Headings rendered and document scrollWidth never exceeded clientWidth. |
| Top-pagination reflow | PASS | Catalog control geometry above table at all five widths; no document-wide overflow. |
| Final standalone | PASS | Version 45 title, isolated v45 main/recovery namespaces. All 61 embedded scripts parse. Catalog page jump worked, then selecting 25 rows reset page 1 and rendered exactly 25 rows (47 pages). |

## QA corrections and limits

- Initial synthetic import fixtures were rejected for missing studio version and an empty senses array. Production import validation correctly preserved the workspace. Corrected the disposable fixture and used Add as copies; no production validation was weakened.
- Initial 60-form generation request was rejected by the existing 50-form maximum. Used a valid 50-form batch; generator limits remained unchanged.
- A hidden-controls CSS collision observed in manual tables was fixed by removing inapplicable generic filter controls rather than relying on hidden styling. The 68-row mapping workflow was retested successfully.
- NOT TESTED: formal screen-reader assessment, physical touch, Safari/Firefox, 200% zoom/text resizing, every large historical/recovery/review table with individually populated datasets, very large DOM performance, hidden invalid editor-field browser behavior across engines, and fully offline file:// use. Generic row-visibility/selection/editor contracts were exercised through bank/mapping/pairing representatives; this is not a claim that every table workflow was exhaustively tested.
- No real user storage was accessed, cleared or replaced. Tests used a disposable preview origin and an isolated standalone namespace. No deployment was performed.

Official documentation consulted: [Tailwind font family](https://tailwindcss.com/docs/font-family), [Flowbite pagination](https://flowbite.com/docs/components/pagination/). Existing compiled build and vanilla JavaScript lifecycle were retained.
