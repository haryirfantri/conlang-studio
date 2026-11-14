# Syntax Stage C — Version 49 preview

Implemented from saved Version 48 (commit `e43d4c98893ec3bf0527eb25c3140f542d039043`). This is the Stage C review milestone; publication is not authorized. The approved Syntax V1 data contract is unchanged. No new framework or dependencies were introduced.

## User-visible changes

- **Phrase structure** is a new Syntax view with create, inspect, edit and recoverable remove actions. A phrase has user-defined constituent slots, optionality, category/relation links, ordering mode, context and notes. Continuous, discontinuous and unspecified arrangements are supported as descriptions. Users can designate zero, one or multiple heads; head IDs stay attached to their slots during reordering. Labels and notes describe dependents without imposing NP/VP or a required head.
- **Constructions** is a new Syntax view with custom names/types, usage conditions, optional links to multiple clause and phrase patterns, notes and the same four statuses. Contrasting constructions coexist without a fixed SVO/SOV assumption. Existing feature requirements and unknown JSON fields remain intact during editing; feature realization is outside this stage.
- Inspectors provide construction-to-pattern and pattern-to-construction navigation. Cross-links open and select the target record in the current language. Lists show construction types and link counts; all five editable collections share search, status filtering and bounded pagination.
- Overview counts now include phrase patterns and constructions. Scope text accurately leaves predicate frames and manual analysis editors for later stages.

## Integrity and recovery

All edits continue through the single existing workspace transaction and validation boundary. Optional `language.syntax` is only created by an explicit save. No legacy Grammar notes, word-order text, shared example ownership, lexical senses, morphology or semantic engine behavior is migrated or replaced by this work.

Removing a linked phrase pattern or construction previews every dependent record. Cancel is read-only. Explicit removal saves a named checkpoint, retains dependents with precise unresolved references, and marks them needs-review (or leaves archived records archived). A construction's missing pattern link can be explicitly removed and replaced through its editor. Active records cannot keep unresolved links. Imported later-stage analyses referencing a removed construction are retained for later review.

Draft helpers reindex record-relative unresolved marker paths by stable slot/constraint identity or reference ID when repeatable lists change. Clearing a link also clears its corresponding marker. Removing a head slot or a constrained slot does not silently drop its other references: validation blocks saving until its head designation or constraint is explicitly repaired or removed. Unknown fields remain preserved.

The existing coordinated importer already maps the full V1 model. Stage C adds tests using newly authored phrase/construction records to verify root IDs, slot/head references, construction links, unknown fields and protected legacy values through Add as copies and full replacement.

## Changed files

| Area | Files |
| --- | --- |
| New editors, head controls and cross-links | `frontend/syntax-panel.tsx` |
| Draft reference-path maintenance | `frontend/syntax-drafts.ts` |
| Editable collection types, shell text and layout | `frontend/types.ts`, `frontend/main.tsx`, `frontend/studio.css` |
| Pure CRUD/removal collection allowlist | `syntax/core.cjs` |
| New bookmark routes | `dist/location-state.js` |
| Contract comment, no schema change | `syntax/model.ts` |
| Deterministic integration suite | `tests/syntax-stage-c.cjs` |
| Generated bundles | `dist/application.js`, `dist/syntax-core.js`, `dist/modern/studio-modern.js`, `dist/modern/studio-modern.css` |

## Tests actually run

`npm run typecheck`, `npm run build` and `npm test` passed on the final source: **33 suites**. The added suite covers headless/multihead/discontinuous phrases, contrasting constructions, immutable CRUD, dependency impacts, explicit removal and marker repair, active-unresolved rejection, ordering contradiction rejection, path reindexing, coordinated import, full replacement, persistence and unchanged storage after a rejected save.

Browser checks used an isolated test namespace and synthetic records, not real language data:

1. Created a Unicode flexible/discontinuous phrase with one required head and one optional modifier. Created two contrasting custom question constructions linking the same phrase. Reordered slots, saved, refreshed and verified the head still identified the correct slot.
2. Navigated construction → phrase → construction and verified target selection. Canceled a dependent removal, then explicitly removed the phrase; the preview named both construction dependents and both became needs-review.
3. Tried to mark an unresolved construction Active: save was rejected with its record name and the missing reference. Removed the unresolved link and successfully saved Active. Restored the named checkpoint and verified the phrase, both links and reordered head returned.
4. Exported the authored workspace and imported it as copies. The second browser-exported JSON validated through SyntaxCore; language/pattern/slot/construction identities changed while head and both construction references resolved to the copy. Original Grammar and word-order values matched. Full Replace workspace from that exported backup succeeded with checkpoint protection.
5. At requested widths 320, 375, 768, 1024 and 1440 px, document scrollWidth equaled clientWidth (305, 360, 753, 1009 and 1425 px including scrollbar effects). Both the construction and phrase dialogs at 320 px had equal inner/scroll widths of 254 px. Edited the original phrase to two heads in the mobile dialog and successfully saved; the copied language remained separate. The subsequent full backup replacement deliberately restored the earlier one-head backup.
6. Escape with a dirty construction draft prompted for discard. Declining retained the unsaved text. Returning the label to its saved value and pressing Escape closed the dialog and restored focus to its Edit button.
7. All other module destinations rendered their expected headings. Final preview console inspection returned no application errors; unrelated extension metadata errors were excluded.

The connected local browser timed out opening the preview; shared preview browser checks completed successfully. One mobile frame navigation click immediately after dialog closure did not change views; a fresh observation and semantic click reached Phrase structure. No source workaround was needed. The final browser test data is recorded in `STAGE-C-BROWSER-TEST-BACKUP.json`; asset identity and individual evidence are in `STAGE-C-BROWSER-QA.json`.

## Remaining limits

This is a structured notebook, not a parser or universal grammaticality checker. Arrangement, order conditions and construction names describe the user's grammar; they do not promise machine interpretation. Only the already-supported local before constraints receive bounded structural validation.

Predicate-frame and manual-analysis records remain preserved/read-only. Their unresolved references are visible but cannot yet be fully repaired in these editors. External word/sense/example deletions that would corrupt Syntax still use Stage B's safe commit rejection until the later integration work provides richer resolution flows.

The 500-record-per-collection and 100-slot limits remain unchanged. This cycle does not claim a large-data performance audit, assistive-technology certification, or the full Stage F browser regression matrix. Existing deterministic regressions and module smoke checks supplement, rather than replace, that release gate.

Next controlled stage: **Stage D — shared examples and manual analyses**, after review of this preview. The published site remains unchanged.
