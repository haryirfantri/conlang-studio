# Syntax Stage E — Version 51 preview

Baseline: saved Version 50, commit `e17bb36a72bfea3e3409c5512017cf2a3dd870da`. This is an unpublished development preview. Stage F bounded checking and release QA remain separate work.

## Delivered behavior

- Predicate-frame CRUD with whole-entry or explicit-sense scope, alternative frames and zero-participant frames. Participants retain stable IDs, independent semantic-role and grammatical-relation fields, optionality, order, notes and feature requests.
- Shared feature-requirement editors for clause/phrase slots, constructions and frame participants. Exact keys and values stay user-defined. Paradigm links are optional and never rewrite morphology definitions or lexical entries.
- Read-only paradigm-row lookup combines requests for the same definition within one owner. It reports incomplete, descriptive, descriptive-key, unresolved, unmatched, missing-component, ambiguous and recorded-match states. Multiple matching rows are never silently selected. A recorded match means saved row values only: no root, sound context, spelling or realization was tested.
- Lexicon details link to exact frames and analyses in the same language. Record bookmarks survive reload; missing IDs show a notice rather than selecting another record. Analysis tokens can explicitly link a bank morpheme.
- Existing Syntax V1 schema and single atomic WorkspaceCore persistence path remain in use. Feature rows have no schema IDs; draft edits explicitly reindex unresolved paths. Unknown fields and legacy Grammar prose/order remain preserved.
- Removal uses named local recovery checkpoints. External word, sense, example, morpheme and paradigm losses use the existing explicit affected-record review flow. Active records cannot retain unresolved references.

## Verification

Production build and TypeScript check passed. All 35 repository test suites passed, including the new Stage E suite for immutable CRUD, coverage outcomes, row conjunction/case sensitivity, unresolved repair/reindexing, import remapping, route sanitization, protected domains and rejected invalid writes.

Browser checks used a standalone preview with an isolated storage namespace and synthetic disposable language:

- Created and saved a Unicode-labelled, explicit-sense frame; verified independent role/relation fields, recorded match, ambiguous alternatives and unmatched requests.
- Reloaded a bookmarked frame; followed its Lexicon entry to the exact manual analysis. Saved an explicit token-to-morpheme link.
- Repaired an imported unresolved paradigm link, then saved the frame Active.
- Edited and saved construction and clause-slot feature requirements; verified descriptive namespaced keys. Browser JSON exports confirmed exact equality of words, bank, lab, Grammar, shared examples, order, development and vocabulary across these feature edits.
- Measured frame-page overflow at 320, 375, 768, 1024 and 1440 pixel iframe viewports: document scroll width equalled client width at all five sizes. The 320px modal also had no horizontal overflow. A mobile edit remained after declining the Escape discard confirmation and saved successfully.
- Cancelled frame removal, then confirmed frame-only removal; restored the named checkpoint and recovered the frame.
- Removed a suffix through the real morphology bank UI. The affected-record dialog enumerated five feature references across a clause, construction and frames. Explicit retention preserved annotations as unresolved/Needs review. Restoring the named checkpoint recovered definitions and links.
- Exported a checksum-valid backup, added it as copies and exported again. Real import-reader and Syntax validation passed; the original language remained exactly unchanged, copied IDs were coordinated, and the sense, feature coverage and morpheme annotation survived. Full workspace replacement through the UI restored the original identifiers and all four frames.
- Smoke-tested all other nine module headings. Observed console errors were browser-extension metadata errors, not application-source errors.

Built asset fingerprint (temporary QA pages excluded): `48dfd3c86586d9196ce9753ded63e1257470c4ef02ec5c4d7da992b8bf7c6c6b`.

## Limits and next stage

This preview does not parse sentences, infer semantic roles, generate syntax, realize requested morphology, or certify grammaticality. Morphology's current feature-name editor accepts a narrower vocabulary than Syntax; unsupported keys remain descriptive and are never translated. Responsive checks used real browser iframes rather than physical devices. Screen-reader and full release acceptance testing remain Stage F work. Local browser checkpoints are recoverable convenience copies; JSON backups are still required for independent retention.

Stage F should implement bounded structural checking and diagnostics, then complete the specification's release QA matrix. No production deployment was requested or performed for Stage E.
