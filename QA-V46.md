# Version 46 QA — unpublished preview

Executed 2026-11-12, against v45 baseline 8c9d4bd5aaabaf867f670cfe665d2b59fa3bc2e9.

- PASS: production build with pinned dependencies; generated classic-script bundle starts in Chrome.
- PASS: all 29 Node regression suites, including new effective-draft, guarded-Undo, location and debounced-save checks.
- PASS: 45 responsive smoke cases, nine sections at 320/375/768/1024/1440 px; no document horizontal overflow. This tests top-level views, not every dialog/subview at every width.
- PASS: all 12 fingerprinted browser release-evidence checks. Detailed scope in `qa/v46-browser.json`.
- PASS: seeded 3-form generation and exact saved batch replay; compatible randomized assignment preview; no form changes.
- PASS: bank 2000 records renders only 50 rows, 712 table descendants. v45 full-view comparison was 28,094 descendants, so these counts have different scopes; the like-for-like v46 view measurement was about 795. Paging/search operate on full data; 50 selected retained off page.
- PASS: pager contrast RGB(34,45,39) on RGB(255,254,250), ratio about 14.13:1. Confirm exact calculated ratio from test record/build log if needed.
- PASS: single discard confirmation, reverted defaults, navigation/back/reopen Grammar saves, immediate lexical Undo, stale Undo disabled after later edit, bounded concept picker and exact-ID search.
- PASS: combining Unicode, IPA, custom class and concept association survive reload.
- PASS: standalone HTML self-contained asset check, separate storage namespace, inline JavaScript syntax, actual startup, blank word order Undecided, dialog Tab/Escape and focus return.
- PASS: protected engine/core persistence/semantic/orthography modules and lockfile have no diff from v45. Existing import/replay/semantic/regression tests pass. No schema migration.
- NOT TESTED: screen reader, physical touch, Firefox/Safari, browser zoom/text resizing, real user data recovery; no WCAG certification claimed.
- UNRESOLVED: catalog redistribution permission; richer morphological taxonomy; remaining large legacy list rendering. See `docs/V46-IMPLEMENTATION-AND-LIMITS.md`.
- NOT APPLICABLE: production deployment, cloud sync/backend tests, data migration. No publication was requested or performed.

A first experimental IIFE bundle failed browser startup because esbuild's CommonJS detection activated UMD require branches. Fixed by preserving classic-script globals; subsequent real-browser startup, UI flows and replay passed. Unit suites alone did not detect this, reinforcing the browser release gate. Release evidence validates recorded results; it does not execute browser automation.
