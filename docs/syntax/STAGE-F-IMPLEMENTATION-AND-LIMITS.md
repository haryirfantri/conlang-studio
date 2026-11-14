# Syntax Stage F — Version 52 preview

Stage F implements the Release 1 structural checking scope from the approved V47 Syntax specification. Baseline: saved Version 51, source `e33132f24fcd397a1088c1ffa05de4c84dce4126`. This version is prepared for review and remains unpublished. It is not a sentence parser, generator, or universal grammaticality validator.

## Delivered changes

`syntax/checks.cjs` defines a pure, deterministic structural contract v1. `frontend/syntax-checks.tsx` adds a keyboard-accessible Checks & coverage view. The existing bridge exposes the pure operation; it has no persistence call. The Syntax V1 schema, storage keys, legacy Grammar prose/order, and import format do not change.

Users can check all saved Syntax structure or select a record. Results identify scope, checked conditions, unsupported conditions, evidence codes and exact paths. Selection is language-scoped, searchable, bounded to 100 matching options plus the current selection, and never substitutes missing IDs. Findings paginate in groups of 25. Results are transient and are discarded when the saved language fingerprint changes, on language switching, or when a different scope/record is selected. Running checks never changes Active, Manually illustrated or source-review labels.

| Outcome | Meaning |
|---|---|
| Not checked | No run for the current selection; also the explicit list of unsupported conditions |
| Not enough information | Empty data, descriptive conditions, missing/unresolved evidence, stale source, or unsupported linguistic interpretation |
| Consistent with selected rules | The explicitly listed saved-data conditions passed; it does not evaluate a sentence |
| Conflict with selected rule | Syntax V1 structural conditions failed, such as a contradictory local before constraint or cyclic graph |

Supported checks reuse the bounded Syntax validator: IDs/schema/limits, language-scoped references, explicit optionality, typed local before constraints and their cycles, constituent graph links/depth, and token-span shape. Bounds against source text are checked only when its acknowledged signature is current. Selected feature requirements reuse Stage E's exact, read-only paradigm-row lookup. Ambiguity never selects a row. Descriptive keys remain descriptive.

No automatic sentence-to-slot mapping exists in V1. Flexible/discourse conditions, discontinuity, construction applicability, valency, semantic-role correctness, morphology realization, spelling and sound contexts remain unchecked. Invalid imports are rejected before becoming editable records; malformed structural conflicts are covered by negative fixtures and the normal editor's focused error announcement.

`frontend/syntax-dialog.tsx` also fixes an observed keyboard issue: Tab now wraps explicitly from the final control to the first, and Shift+Tab wraps back. Dialog titles receive unique IDs. Native Escape behavior and opener focus restoration remain intact.

## Validation actually completed

- TypeScript check and production build passed. All **36 repository suites** passed after the final implementation. The new Stage F suite covers empty data, descriptive vs ordered patterns, exact evidence scope, stale-source handling, missing selections, local contradictions/cycles, unresolved links, feature coverage, Unicode-heavy data and immutability. Existing A–E suites cover all CRUD types, remapping, corrupt data, rollback and cross-module preservation.
- A representative language with 500 categories and long Unicode notes completed a pure check in about **17 ms** in this environment (a fixture measurement, not a universal performance guarantee). In the browser the 500-category imported language remained responsive: the selector rendered 100 matches, search located category 497, and the selected record check returned correctly.
- Browser empty-language execution via Enter returned Not enough information and focused the result region. A specified pattern returned Consistent with selected rules with exact before-constraint and recorded-paradigm evidence. A discourse-conditioned pattern and a manual analysis returned Not enough information with unsupported conditions visible. Changing record or language cleared the old result.
- Editing the single authoritative example in Grammar updated Syntax and flagged its analysis. The checker reported stale-source review and explicitly excluded current-text offset bounds. The exact linked record opened from the result.
- Browser exports before/after checks had identical language arrays. The final checksum-valid export passed the real import reader and Syntax validation. Words, bank, lab, Grammar prose, order, development and vocabulary remained exactly equal to the pre-check snapshot. The intentional shared translation edit kept the same example ID and set analysis review flags; it did not create a second source record. Stage E frames remained identical.
- Actual Add as copies imported the existing frame/analysis backup and the dense fixture successfully. Existing remapping and full replacement tests passed in the regression suite.
- A deliberately unsupported Syntax version was rejected in the browser with “Your current workspace is unchanged.” A contradictory local before constraint failed save with a focused, announced error. The invalid edit was repaired before closing; no invalid data was written.
- A referenced category's removal listed three exact affected paths. Cancel preserved it. Confirmed removal retained the three links as explicitly unresolved. The checker reported them as review findings. Restoring the named checkpoint recovered the category and the ordered-pattern result returned to Consistent.
- Checks/results fit **320, 375, 768, 1024 and 1440 CSS-pixel iframe widths** with document scroll width equal to client width. Screenshots were recorded at all five. At 320px, keyboard execution focused a result region with no horizontal overflow. Mobile navigation exposed all ten modules. Existing Syntax views were also navigated during the responsive sweep.
- All nine existing module headings loaded in the final production-build preview. No application-source console errors were observed; extension metadata messages were excluded.

## Accessibility audit

Checked native labels and headings, meaningful result status text, keyboard execution, focused result region, focused/announced validation error, both directions of dialog Tab wrapping, clean Escape closing, and restoration of opener focus. Browser inspection confirmed the reduced-motion CSS rules disable transitions and smooth scrolling. These checks do not constitute screen-reader or WCAG certification, and the reduced-motion preference was audited in CSS rather than exercised on a physical device.

Measured active UI contrast ratios against white: body ink **14.18:1**, secondary copy **5.10:1**, white primary-button text **5.47:1**, existing focus outline **3.39:1**. Disabled controls were excluded from text contrast requirements. Status differences are expressed in words, not solely colour. Responsive tests use real browser iframes rather than physical devices.

## Evidence and release boundary

`STAGE-F-BROWSER-QA.json` records S-01–S-16 acceptance evidence and the exact production asset fingerprint. `npm run check:syntax-release` checks that fingerprint and the required evidence fields; the existing migration release gate is preserved separately. A passing evidence gate is not user approval to publish.

The audit found and fixed the dialog focus-wrap issue and tightened stale-source wording. An initial dense unit fixture accidentally replaced referenced categories; that fixture was corrected to retain its existing reference targets. The final full suite passes. No schema migration, remote data transmission from the application, or deployment is introduced.

Next step: user review of Version 52 and any requested refinements. Publication requires explicit approval under the project's release policy.
