# Syntax Stage D — Version 50 preview

Implemented from saved Version 49 (`23f0d14aa5386a1893a8968dd3df340bbb66c334`). This completes the Stage D review milestone only. The website remains unpublished; Stage E and the Stage F release gate remain separate work. The approved Syntax V1 schema and existing framework/dependencies are unchanged.

## What changed

**Examples & analysis** is now a Syntax destination with shared-example browsing, filtering and pagination, plus manual analysis creation, inspection, editing and recoverable removal. The example library can be collapsed while working on analyses. Analyses with missing source examples stay visible in the default All analyses view.

Syntax reuses the existing validated Grammar example editor. Sentence text, interlinear gloss, translation and linked word IDs remain authoritative in `language.grammarExamples`. Creating or editing an example in either context changes that same record. Analyses store only annotations, source IDs and a source signature; they never own duplicate sentence text. Legacy Grammar notes and `language.order` retain their original ownership and values.

Each manual analysis supports:

- A label, draft/active/archived/needs-review status, notes, one source example and optional clause-pattern/construction links.
- Surface, unknown, omitted and nonlexical tokens, with optional manual source spans, word links and explicit word-scoped sense links. Offsets count Unicode code points, not grapheme clusters or UTF-16 units. Omitted tokens have no surface spans. Imported morpheme links remain intact and can be cleared; richer authoring is deferred to Stage E.
- User-defined constituents with category, grammatical relation and semantic-role fields kept distinct. Constituents explicitly link tokens and child constituents. Cycles and depth beyond the approved twelve-level limit are rejected.
- A readable structural inspector with levels, included token captions and an inventory. The same annotation is editable with labeled standard form controls; there is no requirement to manipulate a visual tree. Shared structures are referenced after their first display; the preview caps at 300 entries while all data remains in the editor.
- Evidence labels of Not checked, Not enough information, Manually illustrated or Needs review. These are manual evidence labels, not claims of automatic parsing or universal grammaticality.

## Source changes and integrity

The existing shared example save operation now marks attached analyses Needs review when its source signature changes. This includes text, gloss, translation or linked-word changes. It conservatively requests review without moving token offsets, rewriting labels, dropping old annotations or copying the old source text.

The analysis editor identifies stale or missing sources. A user can repair offsets/links and explicitly choose **Use current example after manual review**. This acknowledges source identity; it does not infer an analysis. An out-of-bounds span still fails validation after acknowledgment. Saving Active or Manually illustrated with an unacknowledged source is blocked by the save operation. No parser was added.

Draft helpers preserve record-relative unresolved marker paths when tokens or constituents change. Removing a token used by a constituent, or a constituent used by another constituent, asks the user to remove those links first. Imported unknown fields and annotations are preserved.

All persistence continues through the existing WorkspaceCore transaction. Parent language and fingerprint checks prevent a stale modal from overwriting newer work. The first explicit Syntax save and destructive changes retain the existing checkpoint safeguards. Merely viewing Syntax or creating a shared example does not materialize structured Syntax data in a legacy language.

## Deletion and recovery

A shared review dialog names Syntax records and exact paths affected by external deletions. It is used by:

- Shared-example removal from Grammar or Syntax.
- Lexicon word removal, including dependent words resulting from morpheme-removal decisions.
- Lexical edits that remove explicit senses or other referenced lexical identities.

The user can cancel, or explicitly retain affected Syntax records as unresolved. On the retain path, existing IDs and annotation wording stay intact, affected records become Needs review (or remain Archived), analyses receive the Needs review evidence label, and a named checkpoint is saved before commit. A word or source is never substituted. The general commit validator still blocks any path that attempts to persist unmarked dangling references.

Removing an analysis itself removes only the annotation record. Its source example and lexical records remain. Checkpoint restoration uses the existing full-workspace restore semantics.

## Changed files

| Area | Files |
| --- | --- |
| Shared examples, manual token/constituent forms and structural inspector | `frontend/analysis-panel.tsx` |
| Pure annotation helpers and bounded structure rendering | `frontend/analysis-drafts.ts`, `frontend/syntax-drafts.ts` |
| Shared native modal lifecycle | `frontend/syntax-dialog.tsx`, `frontend/syntax-panel.tsx` |
| Snapshot types, Syntax route and responsive shell | `frontend/types.ts`, `frontend/main.tsx`, `frontend/studio.css`, `dist/location-state.js` |
| Annotation CRUD, source-change flags and explicit external-loss plans | `syntax/core.cjs` |
| Existing Grammar source editor and shared impact dialog | `dist/grammar-examples.js` |
| Lexicon/sense/morpheme removal integration | `dist/list-removal.js`, `dist/semantics-ui.js` |
| Existing-authority bridge | `ui/legacy-bridge.js` |
| Integration and integrity tests | `tests/syntax-stage-d.cjs` |

Generated application, SyntaxCore and modern UI bundles were rebuilt. Historical Stage A test results were regenerated by the existing test command; their earlier baseline observations remain historical.

## Verification actually performed

Final `npm run typecheck`, `npm run build` and `npm test` passed: **34 suites**. The initial run exposed three isolated test harnesses without the new shared helper; deferred bridge lookup and SyntaxCore-conditional legacy integration corrected that compatibility issue. The complete rerun passed.

The new deterministic Stage D suite checks immutable annotation CRUD, protected source/Grammar/order values, Unicode span captions and limits, cycles and bounded structural traversal, exact unresolved marker paths, source-change flags, active/stale acknowledgment, explicit word/sense/example loss decisions, orphan analysis retention, unchanged storage after failed validation, nested import remapping, full replacement and the actual Grammar editor save callback. Existing Stage A–C, lexical, removal, persistence and engine suites continue to pass.

Browser checks used a disposable isolated namespace and synthetic language data:

1. Imported the rich test fixture. Authored a new partial analysis with a manually anchored Unicode surface token, an explicit word/sense link, an unanchored omitted token and two nested constituents. Saved, refreshed and verified persistence.
2. Edited the authoritative sentence in Grammar; Syntax showed the changed sentence and both analyses became Needs review. The annotation editor displayed the source-review notice; explicitly acknowledged the current source and saved without moving the anchor.
3. Removed a linked word through Lexicon. The preview named ten affected word/sense references across frames and analyses. Cancel retained it. The explicit retain path removed the word and preserved unresolved annotation IDs. Restored the named checkpoint and verified the word returned.
4. Linked the new analysis to a secondary sense, removed that sense through the existing word editor, and verified the review dialog named the dependent frames and analysis. Explicit retention saved the lexical edit without silent relinking.
5. Canceled shared-example deletion, then explicitly removed it. Both orphaned analyses remained visible. Restoring the checkpoint brought the source back. Created another shared example from Syntax and verified it appeared in Grammar. Removed the imported analysis through the annotation-only action; the shared examples and lexical records remained.
6. Exported the authored workspace, imported copies, exported again and validated the actual browser JSON with SyntaxCore. Source/word/token/constituent IDs were remapped, child and token links resolved, fresh source signatures were recomputed, and an explicitly missing sense remained explicit. Shared text, Grammar and order matched; the untouched blank language still had no Syntax object. Full replacement from the exported workspace succeeded with recovery protection.
7. Checked requested iframe widths 320, 375, 768, 1024 and 1440 px. Document scrollWidth equaled clientWidth (305, 360, 753, 1009 and 1425 px with scrollbar effects). At 320 px the analysis modal had equal inner/scroll widths of 254 px.
8. In the mobile form, deliberately created a constituent cycle. Save rejected it with the analysis name and corrective diagnostic. Removed the cyclic link, cleared the missing sense link and saved notes successfully. The standard labeled form provided the nonvisual editing path.
9. Escape on a dirty draft prompted for discard; declining retained its edited label. Restoring the saved label and pressing Escape closed the editor. All nine other module destinations rendered expected headings; final console inspection returned no application errors (extension metadata errors excluded).

The final synthetic backup and intermediate copy-verification backup are included beside this report. `STAGE-D-BROWSER-QA.json` binds the evidence to the final deployable assets. A full-page screenshot was captured; fixed shell elements reflect the browser's current scroll position in that capture.

## Remaining boundaries

Stage E owns predicate-frame editors and richer lexical/semantic/morphological connections. Existing imported frames remain validated and preserved but are read-only here; their unresolved links may require checkpoint restoration until those editors arrive. Stage D provides lexical links inside token annotations, not automatic valency inference or morphology realization.

The approved limits remain: 500 analysis records per language, 200 tokens and 100 constituents per analysis, twelve constituent levels, and the existing source-text limits. Source and analysis browsers page independently. This cycle does not claim a realistic maximum-size performance audit, full assistive-technology certification, or the complete Stage F browser regression matrix. Those remain release gates.

Add as copies is the tested existing language-copy path; no new clone command is introduced. The historical descendant-language feature remains a separate sound-change workflow. No publication or irreversible changes to real language data occurred.

Next controlled stage: **Stage E — optional lexical, semantic and morphological connections**, after review of Version 50.
