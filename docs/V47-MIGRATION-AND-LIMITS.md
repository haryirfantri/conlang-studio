# Version 47 — frontend migration, stage 1

Date: 2026-11-13. Status: unpublished preview. Baseline: Version 46, source commit `6168fa005ed4ba76f73f80f6e461c0f82992be6f`. Design reference: user-supplied `Conlang-Studio-Complete-UX-Overhaul.html` (Studio OS). This version is the first usable migration increment, not a claim that every specialist editor has been rewritten in React.

## Delivered

- React 19.3.1 and strict TypeScript 7.0.2 UI, built by Vite 8.3.8 with the React plugin. Exact dependency versions are locked.
- React Aria Components 1.22.1 for buttons, command search, focus-managed dialogs and dismissible mobile navigation. Lucide icons, visible section names and an expandable desktop rail.
- Reference-inspired persistent header, language selector, local save status, quick word creation, JSON download, contextual breadcrumbs and mobile dock. Section names are consistent between desktop, mobile and search.
- New Overview uses actual language counts and recent entries. It avoids invented completion percentages. Existing language order is preserved; new languages still start with Undecided.
- React Lexicon with TanStack Table 8.21.3: full-dataset search and sorting before page slicing, stable entry-ID selection, per-language temporary browsing state, top pagination, 25/50/100 page sizes, first/previous/next/last controls and direct page entry. Mobile rows expose the same entry details and edit/removal actions.
- Lexicon search includes the existing semantics index plus linked concept IDs and labels, sense definitions/functions and usage examples. Original saved Unicode is not normalized or rewritten; only the search index is normalized.
- Sorting remains available on mobile through a native sort selector. Filters include custom word classes and concept-link presence. Clear filters preserves the data.
- All nine navigation sections remain reachable. Specialist editors use the updated design tokens while retaining their existing functionality in one explicitly owned content island.
- Single-file HTML export is retained, including the React bundle, styles and fonts. The exported preview uses its own v47 storage and recovery namespace.

## Architecture and preservation

`frontend/` owns the new application shell, Overview and Lexicon browser. `ui/legacy-bridge.js` exposes a typed read/command boundary to the existing runtime. The bridge does not implement a new persistence writer, duplicate the workspace, change the saved schema, or reinterpret linguistic classifications. React never renders children inside the legacy content island; legacy rendering never writes React-owned view roots.

The retained lexical editor is deliberately still a protected legacy dialog: sense editing, concept starters, spelling, suggestion provenance, shape metadata, composition and link synchronization continue through the existing validated commit paths. Addition review, incoming matches, generation review, dependency removal, import preview and recovery dialogs also remain retained components. The new removal buttons delegate to the existing checkpointed removal and guarded Undo workflows.

Navigation passes through one existing departure guard and awaits pending Grammar writes. A rejected guard or failed flush prevents the transition. Browser Back/Forward and validated module/view URLs are retained. Main focus returns to the new screen heading, and word-save focus has a React-aware adapter.

Tailwind/Flowbite remain only where the retained v46 components need them; they do not control React dialog state. Vite builds the new UI; the established classic-script ordering remains in the engine bundle. The new build command invokes the retained build, Vite and an assembly step. No server, account system, cloud synchronization or storage migration was introduced. No production deployment was performed.

An emergency `?legacy=1` URL opens the retained interface with the same origin's workspace. It is not a separate storage copy. Do not keep editing in both interfaces simultaneously; existing save-conflict protection applies across tabs.

## Validation performed

- Strict TypeScript check and production build pass.
- 49 of 50 sampled original runtime source/asset files are byte-for-byte unchanged; the rebuilt Atelier controls bundle is the sole changed item in that sample. Its source is unchanged.
- Existing 29 regression suites pass; one new suite covers immutable Unicode/semantic search, stable-ID selection, page bounds, invalid routes, one guard per transition and failed Grammar-flush departure protection.
- Chrome browser: fresh word create/save/reload with combining characters, IPA, literal HTML-like text and a literal `random` word class. Literal text rendered as text.
- Chrome browser: Night concept lookup, definition, save and display through the React browser; concept label computed as monospace, regular weight.
- Disposable 2,000-word / 2,000-morpheme fixture imported through the visible backup-preview workflow. React Lexicon renders 50 body rows and 1,016 table elements. Page 1 selections survive direct jump to page 40, with 50 off-page selections disclosed. A page-40 search finds audit0001; global descending sort starts with audit2000.
- Retained bank renders 50 body rows. Selecting the first page and using Last shows audit1951 on page 40 and 50 selections off-page.
- Enabled bank pager: RGB(32,43,64) text on white. New React enabled pager uses explicit dark foreground on white. Disabled controls remain visually distinguishable.
- Unsaved assignment weight 1→2: cancel retains 2 in the editor; a subsequent accepted departure reaches Lexicon with no second confirmation.
- Grammar note with combining characters and literal text survives navigation, browser Back and reload.
- Single-entry removal creates the existing checkpoint and exposes Undo in the React shell. Undo restores the Unicode entry and it survives reload.
- All nine sections checked through visible navigation at iframe widths 320, 375, 768, 1024 and 1440 px: 45 checks, no document-wide horizontal overflow. Scrollbars reduce document client width as expected. Mobile navigation opens and closes through the focus-managed dialog.
- Standalone export starts independently, saves nara/night and retains it after reload. Seed `v47-migration-replay` produces identical arrays of six forms on two runs.
- Command palette searches and navigates to Grammar. Existing lexical edit dialogs remain separate from the command overlay.

## Remaining migration work

1. Migrate specialist editors into React by complete workflow, starting with Semantics and the Morpheme Bank. Preserve full-data operations and off-page drafts; do not convert editable table DOM to disposable rows without moving draft state first.
2. Replace retained lexical/review dialogs only after reproducing every existing semantic, provenance, relationship and save-conflict contract in typed commands and tests.
3. Reduce the original hidden scaffold and classic globals once the corresponding consumers have migrated. Current dual UI bundles add payload during the transition; this is an intentional temporary cost, not a performance optimization claim.
4. Continue mobile task-density work within the deeper specialist subviews. Passing overflow checks does not certify efficient workflows, touch behavior or accessibility.
5. Add CI browser and accessibility automation. Current browser evidence is manually exercised through the supported browser tool; the release evidence script checks matching assets and required recorded cases, not independent browser execution.
6. Screen-reader, physical-device, Firefox/Safari, 200% zoom/text-resize and complete WCAG testing remain unverified. React Aria does not itself establish application conformance.
7. Catalog redistribution permissions remain unresolved. No new catalog rights are implied by this migration.

## Commands

- `npm ci`
- `npm run typecheck`
- `npm run build`
- `npm test`
- `npm run check:release -- qa/v47-browser.json`
- `node scripts/export-standalone.mjs 47 /absolute/output.html`

The release report is tied to the exact `dist/` fingerprint. Any subsequent built-asset change invalidates it. Preserve the production storage keys and Site identity during the remaining migration. Keep every version unpublished until the user explicitly requests publication.
