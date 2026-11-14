# Syntax Stage B — Version 48 preview

Status: implemented, tested and prepared as an unpublished preview. Production publication is not authorized. Baseline: Version 47, with the approved Stage A Syntax V1 contract. This cycle implements Stage B only.

## What is available

Syntax is the tenth workspace destination, available in desktop navigation, mobile All tools, command search and bookmark routes. Its four views are Overview, Constituent order, Categories and Relations. Categories, relations and clause patterns support creating, editing, inspecting, searching, filtering by status and paginating records. Clause patterns support user-defined slots, optional constituents, category/relation links, semantic roles, specified/flexible/discourse-conditioned/descriptive modes and local typed before constraints. Existing feature requirements and other approved fields are retained when editing.

The overview displays the existing word-order summary and Grammar syntax prose read-only. A recognized S/O/V summary can explicitly create an editable draft; it does not infer categories or relations. Viewing Syntax does not create Syntax data. The first explicit save creates optional `language.syntax` version 1 and a named recovery checkpoint.

## Data and recovery behavior

All writes use the existing WorkspaceCore transaction. SyntaxCore plans on detached copies and validates the workspace at the existing save/load/import boundaries. The approved schema, original `language.grammar.syntax`, `language.order` and shared `grammarExamples` ownership remain unchanged. There is no separate Syntax persistence store.

Removing a referenced category, relation or clause pattern presents the exact dependents. Cancel leaves the workspace unchanged. Explicit removal retains dependents, marks them needs-review (or leaves them archived), records precise unresolved references and saves a named checkpoint. Editable slot links can be relinked or cleared. Recovery restores the whole checkpoint, as in the existing workspace recovery workflow.

Adding an imported language as a copy remaps Syntax record and nested IDs, shared example IDs, word IDs and explicit word-scoped sense IDs together with their references. Existing language-scoped morpheme and paradigm identities are retained, matching the existing copy behavior rather than introducing an unrelated morphology migration. Originally fresh analysis source digests are recalculated after reference remapping; stale analyses remain flagged. Full workspace replacement preserves the backup's identities. Malformed data and unsupported Syntax versions are rejected before replacement.

Deleting a word, sense or shared example that would leave a dangling Syntax link is blocked at commit with a diagnostic; original storage is preserved. The legacy removal preview also reports Syntax dependencies. Automatic unresolved handling for these external deletions belongs to later integration work.

## Files changed

| Area | Source |
| --- | --- |
| Data operations and coordinated remapping | `syntax/core.cjs` |
| React forms, lists, native dialogs and overview | `frontend/syntax-panel.tsx` |
| Shell navigation, snapshot types and responsive styles | `frontend/main.tsx`, `frontend/types.ts`, `frontend/studio.css` |
| Existing persistence authority and draft guard | `ui/legacy-bridge.js` |
| Validation, import, routing and removal integration | `dist/app.js`, `dist/workspace-backup.js`, `dist/navigation.js`, `dist/location-state.js`, `dist/location-ui.js`, `dist/list-removal.js` |
| Build entry and generated Syntax bundle | `ui/shell.html`, `package.json`, `dist/syntax-core.js` |
| Deterministic integration tests | `tests/syntax-stage-b.cjs`, `syntax/test-harness.cjs` |

Generated application and React assets are rebuilt from these sources. No dependency or framework migration was added in this stage. The Version 47 React/TypeScript shell and retained specialist editors remain the baseline.

## Verification actually performed

- Production build and TypeScript checks passed. All 32 test suites passed; the final small null-input guard was additionally checked with the Stage B suite. Subsequent CSS-only changes were rebuilt and verified in the browser.
- New deterministic tests exercise immutable CRUD, optional absence, malformed JSON/status/versions, coordinated import maps including explicit senses and all seven Syntax collections, full replacement identities, unresolved references, stale source anchors, route round trips, blocked word/sense/example deletion, unchanged storage on rejection and quarantine/fallback behavior.
- In an isolated browser namespace, created a Unicode category, a relation and a discourse-conditioned pattern with an optional linked constituent; refreshed and verified persistence. Successfully edited an existing category. Canceled dependent removal, then removed with explicit unresolved markers; the dependent pattern became needs-review. Restored the named checkpoint and verified that the category returned.
- Browser Add as copies imported the rich fixture. Its downloaded JSON validated with SyntaxCore; all seven collection counts, original Grammar object and custom word-order text matched the source. Then the same browser backup completed full Replace workspace. An unsupported version 99 file showed “current workspace is unchanged” and no import preview commit.
- Dirty-draft cancellation retained the edited text when discard was declined. Mobile cleared an unresolved slot category and saved successfully. A second-tab write triggered the existing newer-workspace notice; reloading read the newer workspace.
- Checked Syntax routes through refresh, language switching, mobile navigation and command search. Opened all nine other workspace destinations and verified their headings; no application console errors were returned. Browser extension metadata errors were excluded.
- At requested iframe widths 320, 375, 768, 1024 and 1440 px, document scrollWidth equaled clientWidth (305, 360, 753, 1009 and 1425 px after the scrollbar). The 320 px clause dialog also had no horizontal overflow (254 px inner width/scrollWidth). Mobile navigation exposed all ten destinations.
- Visual review found inherited sidebar layout/text styles affecting the inspector. They were corrected, rebuilt and rechecked: slot labels now use rgb(32,43,64) on the light inspector background.

The browser fixture and exported backup are synthetic test data, not the user's language workspace. `STAGE-B-BROWSER-QA.json` binds these checks to the final assets. Historical Stage A results describe the pre-implementation baseline; their earlier import gap is closed by the Stage B suite.

## Boundaries and remaining risks

Phrase-pattern, construction, predicate-frame and manual-analysis editors are deferred to stages C–E. Their approved imported data is validated and preserved, with counts shown in the overview, but is read-only here. Unresolved links in those later-stage records cannot yet be repaired in these forms. There is no parser, automatic sentence generation, automatic morphological realization or universal grammaticality verdict.

Stage F remains responsible for the full release matrix: accessibility audit, realistic large-data performance, exhaustive keyboard/assistive-technology behavior and full cross-module regression workflows. The previous release gate's specialized morphology/semantic interaction cases were not all rerun in this Stage B browser cycle. Automated regressions and module smoke checks do not substitute for that gate. Browser-local recovery is not external backup or account synchronization. The legacy-only fallback links to the modern Syntax interface; it does not implement duplicate legacy Syntax editors.

Next controlled stage: Stage C, phrase patterns and constructions, after review of this preview. Nothing has been published.
