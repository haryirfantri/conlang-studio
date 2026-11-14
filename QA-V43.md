# Version 43 release checks — unpublished

Date: 12 November 2026 (Asia/Jakarta). Recoverable baseline: Version 42 commit 5cf7700ec9562d5b3887c27740da7be48f8efbd1, archived before edits with a readable 107-entry file manifest. Real live data was not accessed or modified; browser fixtures were disposable localhost languages. No deployment was performed.

## Evaluation findings

| Finding | Result | Executed evidence |
|---|---|---|
| F01 Recovery/incoming class mismatch | PASS | Browser verb-only meaning proposals are rejected with Apply hidden. Complete suggestions apply person/root/pronoun together. Draft save and incoming-meaning save retain pronoun and selected contribution. |
| F02 Silent root fallback | PASS | Browser draft list displays unassigned; editor type is blank and required. Saving without type stays in the dialog. Explicit Prefix completion creates only a bank entry. Core completion without a type throws atomically. |
| F03 Fixed-affix override eligibility | PASS | Browser Night configured as two distinct prefix/N/A contributions, activated individually with Core sets off. Explicit Prefix + active lists previews 1 bank, 0 lexicon; optional grammar filter stays enabled. |
| F04 Pool-count distortion | PASS | Node contract tests produce 800 prefix choices out of 1,000 deterministic stratified draws with 8:2 weights in both large and small concept pools. Class aliases/extra contributions likewise do not multiply a class score. |
| F05 Incorrect eligibility count | PASS | Browser Root + explicit Verb + Grammar Core reports 0 reviewed concepts / 0 of 1 forms, then creates one draft. |
| F06 Literal labels | PASS | Browser custom class named random selects its configured concept and saves as literal random. Node tests cover exact-label strategy decoding, drafts retaining literal labels, whitespace identity, and case-sensitive matching. |
| F07 Contribution alternatives | PASS | Browser saves two prefix/N/A Night alternatives with distinct contributions. Pairing preview shows the selected contribution; bank details show the same suggestion-origin snapshot. Node tests cover stable identities, reciprocal records, structured import validation and JSON round-trip. |

## Other executed checks

- PASS: production build; pinned dependencies unchanged (Tailwind 4.3.5, Flowbite 4.0.2, esbuild 0.28.2). No lockfile changes. Downloadable format docs synchronize during build.
- PASS: all 27 Node suites, including the new proposal-contract suite; existing import, persistence, quota/stale-state, links, removal and engine/replay tests remain passing.
- PASS: 40 browser layout/navigation combinations: all eight required modules at 320, 375, 768, 1024 and 1440 CSS px, using a separate exact-width iframe harness. No page-level horizontal overflow or visible non-table controls outside page bounds. Existing long IPA/combining strings were retained. These are layout/navigation checks, not blanket functional passes.
- PASS: incoming-match dialog at all five widths: 269/324/717/760/760 px; no horizontal overflow and no unlabelled visible input/select/textarea controls.
- PASS: manual Unicode entry ŋáɬǀə with explicit shape 1/CV saves and reopens with the same form, IPA, count and structure.
- PASS: standalone Version 43 starts in its own empty namespace; all eight modules navigate. All 59 inline scripts parse, scripts/styles/font are inlined, and the production storage key is absent.
- PASS: retained a Version 42 disposable language with its existing entries unchanged (including old classifications); no retroactive reclassification occurs.
- PASS: source inspection/diff confirms shared catalog IDs/definitions/Core membership, generator engines, production persistence keys and hosting configuration were not changed. New metadata is optional and structurally validated, not a migration.
- PASS: browser regression scenarios are retained in tests/browser-semantic-regressions.mjs for the CUA Tab API. Their UI sequences were executed through CUA; they are separate from the Node-only npm test runner.
- NOT TESTED: full WCAG audit, screen reader, physical touch devices, Firefox/Safari, offline file:// behavior, or real-workspace restore. Existing isolated automated restore/import coverage passed. No claim of complete accessibility certification.
- NOT APPLICABLE: publishing. This is a saved preview release only.

## Changes and practical limits

Changed semantic request/selection, addition planning/recovery, shared suggestion controls, class/shape handling, linked optional metadata, combination editor, pairing feedback, data-format docs and build/export scripts. Contribution notes remain provenance; catalog functions and user definitions are preserved. Optional combination IDs resolve old configurations in memory without rewriting them. Explicit manual unconventional classifications remain allowed.

Batch planning now uses one working plan instead of cloning the complete language recursively per form. Local out-of-UI stress measurements improved from Version 42's 264/2591/8042 ms to 177/1622/6285 ms for 100/500/1000 forms on this environment; the UI caps batches at 50. These are planning measurements, not device/rendering benchmarks or a guarantee of large-batch performance.

No unresolved defect from F01–F07 remains in the executed checks. Final live promotion still requires user review and explicit approval.
