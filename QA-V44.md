# Version 44 preview — UX acceptance evidence

Date: 12 November 2026. Baseline: saved v43, commit `ebf49f0e0127001fa1208fdf2a4a78464fb7bbc5`. Delivery: saved preview and isolated standalone HTML; unpublished. Live production data was not accessed or modified.

## Implemented scope

- UX-01: view-only pagination for Concept catalog **and** Priorities & coverage. Default 50; choices 25/50/100. Coverage and semantic filters precede whole-dataset search/column search and stable sorting; page slicing happens last. These tables opt out of the rendered-row enhancer. Clear empty state, counts, valid-page reset/clamp, per-language session context and explicit back/focus return.
- UX-02: Generate / Configure / Develop native button groups. Only the active group's subviews are shown; all nine existing view IDs and cross-module targets remain. Last subviews are remembered per group/language for the session. Existing unsaved-edit confirmation remains authoritative.
- UX-03: responsive 44px targets for frequent affected controls, 16px inputs and at least 14px hints on mobile. All existing responsive modules remain reachable.
- UX-04: semantic concept identity and Open concept action remain visible in a sticky identity column on mobile. Existing scroll regions and horizontal hints remain, including Phonology. No additional table library or global card conversion.
- UX-05: extends the existing optional/collapsible Overview guidance with settings, generation, bank and vocabulary links. Explicit reversible sound-review acknowledgment; prepopulated inventories do not imply review. Per-language UI preference uses a separate key and in-memory fallback; no linguistic schema change or completion percentage.
- UX-06: scoped consistency pass on new controls: native roles/labels, sort state, live result/page counts, explicit off-page selection disclosure, focus after search/page/sort/detail updates, existing protected dialogs/save/error handling. This is not a claim of a full WCAG audit.

Changed source: `dist/semantics-section.js`, new `dist/paged-table.js`, `dist/lab.js`, `dist/overview.js`, `dist/navigation.js`, `dist/index.html`, `styles/atelier.css`, compiled `dist/atelier.css`; new `tests/semantic-pagination.cjs`. No dependency/version or hosting changes.

## Executed results

| Check | Result | Evidence |
|---|---|---|
| Recoverable code baseline | PASS | Created `v44-baseline/v43-source.tar.gz`, listed archive and extracted the complete dist reference successfully. Prior saved v43 commit remains the rollback point. |
| Production build | PASS | `npm run build`: downloadable docs, Tailwind 4.3.5 CSS and esbuild 0.28.2 / Flowbite 4.0.2 JS compiled successfully. Lockfile unchanged. |
| Regression suites | PASS | `npm test`: all 28 suites, including all 27 v43 suites and new semantic pagination checks. Repeated after final source changes. |
| Protected code | PASS | 21 protected engine, persistence, recovery, proposal, catalog and editor files compared byte-for-byte with v43. No storage key, data migration or linguistic engine changes. |
| Pagination algorithm | PASS | 1,158 synthetic records: exact page union, bounds, off-page search, global sorting, column filtering, empty result, size changes, clamp and input-record immutability. |
| Actual catalog completeness | PASS | Browser collected all 12 pages at size 100: 1,158 IDs, 1,158 unique; exact default order matched the full rendered v43 baseline. |
| Actual catalog search/sort | PASS | From page 24 searched “night”: Night and Star found; concept-column search narrowed to Night. Concept ascending began “(Is) mine”; descending began “Younger generation”. |
| Return context/focus | PASS | Opened concept from page 2, returned to page 2; searched Night, opened details, returned to retained query and focused Open concept. Detail heading receives focus on opening. |
| Language view isolation | PASS | Original language retained size 25/page 2 while a newly created disposable language opened at size 50/page 1. Switching back restored original state. Session browsing preferences are intentionally not persisted across reload. |
| Cross-page priority selection | PASS | Selected 50 on page 1, moved to page 2. Count and confirmation disclosed all 50 off-page selections. Applied High; selection cleared; returned to page 1 and all 50 priority selects displayed High. |
| Keyboard/empty state | PASS | Submitted a no-match query with Enter; no-match guidance displayed; search retained focus. Cleared searches to recover the catalog. |
| Responsive module availability | PASS | Nine routes × widths 320/375/768/1024/1440 = 45 browser checks. Every view rendered its heading; document scrollWidth never exceeded clientWidth. Intentional table scrolling excluded from document overflow. |
| Morphology reachability | PASS | All nine subviews tested via group + subview at both 1440 and 390px; selected states correct and no document overflow. |
| Unsaved input guard | PASS | Changed an unsaved formation frequency 10→9, attempted Develop; confirmation appeared. Canceled: retained editor and value 9. Restored 10 without saving. |
| Contextual navigation | PASS | Overview concept I opened exact detail; reviewed root/pronoun combination displayed. Existing lexical creation from this detail worked. |
| Unicode/class/concept persistence | PASS | Saved disposable `v44-é-ŋ̊`, IPA `t͡ɕəː.ŋ̊`, concept I, class pronoun. Linked sense displayed correctly; after reload and selecting its owner language, Lexicon retained exact rendered strings and class. Sound-review acknowledgment remained checked when reopening guidance. |
| Mobile semantic action | PASS | At 320px, sticky identity column and visible Open concept action measured 44px tall; no document overflow. Visual review also performed at 390px. |
| Standalone packaging | PASS | Exported v44 HTML, 1,246,144 bytes, 60 inline scripts all passed `node --check`. No external script/stylesheet dependency; v44-specific main/recovery namespaces, no production main key. Browser smoke verified title and 50-row Semantics view; generated 3 forms. Random type + class pairing preview retained compatible grammatical suffix / not applicable proposals (plural, singular, present tense); canceled without committing. |

## Matched catalog measurements

Same browser, default complete catalog, no active search/domain/coverage restriction. Element count is descendants of `#view`; heights are document scrollHeight. These are deterministic layout samples, not performance timing benchmarks.

| Width | Build | Rendered concepts | View elements | Document height |
|---|---|---:|---:|---:|
| 1440 | v43 | 1,158 | 12,721 | 124,544px |
| 1440 | v44 (50/page) | 50 | 773 | 5,310px |
| 375 | v43 | 1,158 | 12,721 | 263,135px |
| 375 | v44 (50/page) | 50 | 773 | 9,613px |

No rendering-time percentage or mobile-device performance claim is made.

## Shared feedback patterns retained

| Situation | Pattern |
|---|---|
| Save | Existing awaited persistence; status/toast after success. Committed entry values remain authoritative. |
| Invalid or failed save | Existing editor error/dialog remains; do not replace a failed workspace with defaults. |
| Empty filtered list | Distinguish no matching concepts from no concepts in the chosen view; keep filters usable. |
| Bulk operation | Show all selected count, off-page/filtered count and explicit preview before applying. |
| Destructive operation | Existing confirmation/checkpoint/recovery paths remain; no destructive test against real data. |
| Dynamic list update | Retain a usable focused control; detail return targets originating concept if present. |
| Navigation | Native button groups with selected state; existing editor guard and cross-module targets. |

## Limits and follow-ups

- NOT TESTED: formal screen-reader assessment, physical touch devices, Safari/Firefox, 200% browser zoom and independent 200% text resizing, complete contrast/target-spacing audit, rendering-time benchmarks and full offline `file://` behavior. 44px is an ergonomic goal; it must not be confused with WCAG 2.2 AA's 24px minimum with exceptions.
- NOT TESTED in this iteration: every historical v43 browser semantic-recovery scenario, all destructive/restore workflows end to end, real-workspace migration or restore. Existing automated proposal/persistence/removal/import suites passed; they do not substitute for these browser checks.
- No full alternate mobile card system: current table regions, hints and sticky semantic identity/action address the observed browsing problem without changing edit/selection workflows. Evaluate other dense tables with representative real tasks before adding more presentation modes.
- Established custom/IPA-heavy test data beyond the Unicode lexical sample and large catalog remains covered by existing automated suites and previous QA; not newly replayed across every view.
- Historical simulated-storage warnings remain environmental observations, not confirmed application defects. Test preview runs used actual browser storage under a disposable origin/isolated standalone namespace.
- UI guidance preference keys remain outside linguistic JSON export. Their failure uses an in-memory fallback and must never trigger workspace reinitialization.
- No release/promotion claim: this preview is for review, and production publication still requires approval.

Official implementation references checked: [Tailwind source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files), [Flowbite JavaScript lifecycle](https://flowbite.com/docs/getting-started/javascript/). Existing production build/source scanning and Flowbite lifecycle were retained.
