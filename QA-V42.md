# Version 42 validation

Baseline: Version 41 commit 9cd550099c1a7634c4bb92cb6d18b297c6aae0a8; recoverable dist/tests/package/hosting tar recorded before edits. Testing uses isolated local preview data only. No live workspace was read or modified. No publication requested.

- PASS: production build (Tailwind 4.3.5, Flowbite 4.0.2, esbuild 0.28.2; unchanged lockfile).
- PASS: all 26 Node regression suites. New semantic-compatibility suite covers 106 reviewed Core IDs, Night, grammatical person tuples, bound N/A/bank-only routing, explicit constraints, unreviewed fallback, overrides/disable/Other, shape weights, import validation, record/ID preservation and generator independence.
- PASS: browser Semantics → Night displays root/noun; disable/save and restore/save round-trip through the actual editor.
- PASS: create word from Night starts with noun, and Randomize meaning preserves noun while proposing a compatible noun concept.
- PASS: browser generates six forms, previews random type + random class, then saves six bank entries and five Lexicon entries. Bound imperative prefix displays not applicable and stays bank-only; lexical concepts use appropriate classes. Form spellings/IPA remain identical in the preview.
- NOT TESTED: full WCAG audit, screen reader, and all five requested responsive breakpoints in this environment. Existing responsive components are reused; no claim of complete accessibility certification.

Changed components: semantic suggestion data/selection, per-language combination editor, manual semantic randomization, generated pairing preparation and explanatory copy. Existing records are never reclassified. Catalog meanings, core membership, IDs, form-generation algorithms and storage keys are unchanged. Metadata is additive and optional. Historical transfers and saved suggestions keep their existing content.
