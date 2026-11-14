# Version 46 implementation and limits

2026-11-12. Unpublished preview. Baseline v45: 8c9d4bd5aaabaf867f670cfe665d2b59fa3bc2e9. A recoverable baseline archive was created and its contents verified before edits. No production data was edited or reset.

| Audit issue | Implemented | Remaining boundary |
|---|---|---|
| F01 pager contrast | Sidebar selectors scoped; explicit pager colors/focus | No accessibility certification |
| F02 browser release gate | Exact-dist fingerprint with required browser evidence; 29 regression suites | Gate validates evidence; it is not an automated browser driver |
| F03 duplicate discard | One assignment navigation guard | Other editors retain existing guards |
| F04 stale/reverted draft | Effective comparison with defaults; discard clears draft; revert clears dirty | New categories count as edits |
| F05 bank performance | Full-data search/filter/sort then page slice; cross-page selection | Some legacy lists still render all rows |
| F06 Grammar writes | 450 ms debounce, immediate in-memory text, Save now, lifecycle flush; failed saves retain pending text | Whole workspace serialization remains |
| F07 mobile density | Compact bank; filters/transfer and semantic metadata in disclosures | Specialized controls remain dense |
| F08 history | Bookmarkable language/module/view/concept IDs; guarded Back/Forward | Search, selection and filters remain temporary |
| F09 reviewed concepts | Reviewed/needs-review catalog filters; conservative eligibility explained | 1,052 selectable concepts lack reviewed profiles |
| F10 model boundaries | Custom word-order text with suggestions | Five morpheme types retained; richer morphology needs compatible migration |
| F11 apparent SOV confirmation | New blank languages use Undecided | Existing/imported SOV preserved |
| F12 local/account confusion | Origin-local and sign-in distinctions explained | No cloud sync or account-scoped browser storage |
| F13 fallback age | Explain first fallback vs recent checkpoints; counts/scope shown | First fallback behavior preserved |
| F14 catalog rights | Publication gate retained | Redistribution permission remains unresolved |
| F15 script coupling | Reproducible single production asset | Existing global APIs remain |
| F16 heavy restore | Guarded session Undo for individual Lexicon removal | Bulk/bank removal use checkpoints; restore replaces whole workspace |
| F17 action arrow glyph | Static action arrows use inline SVG | User Unicode still depends on platform fonts |
| F18 naming/help | Workspace export filename, honest download-started status, current build/data docs | Download initiation cannot verify external retention |

## Protected contracts

Main key: `conlang-studio-canonical-v1`; recovery DB: `conlang-studio-canonical-recovery`. No schema migration, taxonomy expansion, engine replacement, backend or account system was introduced. All eight required modules plus Orthography remain. Generator frequencies remain independent of assignment frequencies. Meanings, senses, IDs, links and custom labels retain their existing schema.

QA used separate preview storage and a disposable fixture of 2,000 Lexicon and 2,000 bank records. It did not access the live browser workspace. The standalone HTML uses a separate v46 namespace; export/import is required to move chosen data deliberately.

## Build and release contract

Run `npm ci`, `npm run build`, `npm test`. Versions remain Tailwind CSS/CLI 4.3.5, Flowbite 4.0.2 and esbuild 0.28.2. No package dependency added; lockfile preserved.

Edit shell markup and ordered scripts in `ui/shell.html`. Named `dist/*.js` files remain source modules; `dist/application.js` and `dist/index.html` are generated. Preserve classic-script globals: wrapping the concatenation in a CommonJS-detected IIFE changes UMD branches and breaks startup. The bundler omits that wrapper. Keep engine registration and initialization order.

Run `npm run check:release -- qa/v46-browser.json` after final build. Any dist change invalidates evidence. This validates recorded browser results, not browser automation or WCAG conformance. Unit tests alone are insufficient release approval.

## Remaining work

Resolve catalog redistribution permissions before public promotion. Screen-reader, physical touch, Firefox/Safari, 200% zoom and text-resizing tests remain NOT TESTED. Extend data-first rendering to other lists only after profiling. Design richer morphological types separately with compatible import/export and recoverable migration; do not overwrite existing classifications.
