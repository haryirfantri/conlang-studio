# Conlang Studio Atelier preview

Base deployment 30, source revision `f2bcdb0df22eb798b96067217261460ced8ac934`. This preview is a presentation update. The browser workspace contract and linguistic engines use their existing code paths.

## Build and review

Run `npm ci`, `npm run build`, and `node --test tests/*.cjs`. Serve `dist/` with a static server such as `python3 -m http.server 8000 --directory dist`. The build uses the pinned Tailwind CLI and Tailwind CSS 4.3.5, Flowbite 4.0.2 and esbuild 0.28.2. The pinned dependency tree is in `package-lock.json`. Tailwind scans the static HTML, vanilla JavaScript templates and Flowbite Collapse sources. The atelier stylesheet omits Tailwind Preflight and Flowbite's generic form resets to keep the specialized editors predictable. The compiled stylesheet and standalone JavaScript bundle require no CDN.

`ui/atelier-controls.js` owns three Flowbite Collapse disclosures. The mobile navigation and storage popover bind once. Lexicon filters release their Flowbite instance when the view re-renders and rebind with the current filter state. Escape dismisses the disclosures and restores focus. Native dialogs keep the existing draft protection and modal behavior.

## Design system

| Role | Tokens and rules |
| --- | --- |
| Paper and surfaces | Canvas `#f6f5ef`, sheet `#fffefa`, moss `#e7eee2`, dividers `#d9ded2` |
| Text and state | Ink `#222d27`, secondary text `#516058`, primary action `#244b39`, focus `#8b482c`, destructive text `#9a392d` |
| Type | Georgia headings and lexical headwords, system controls, the bundled phonetic face and IPA fallback stack |
| Geometry | 4 px spacing base, 6–14 px radii, thin borders and restrained shadows |
| Reflow | Desktop rail above 820 px. Compact disclosure navigation below. Lexicon rows become stacked entries at 700 px and below. Wide technical tables retain scrollable wrappers. |
| Motion | Short state transitions and the existing reduced-motion media rule |

The main changes are a new language selector and navigation rail, an Overview folio with linked metrics, a dictionary layout with persistent filter controls, grouped sound controls and role-coded phonology, a separate morphology generation work surface, a filtered concept catalog, a grammar notebook, grouped tool views, and separate identity, backup and deletion panels. Editing dialogs keep IPA, senses and cross-module actions available. The word editor focuses the written form and the reading dialog focuses its title.

## Verification

| Check | Status and evidence |
| --- | --- |
| Baseline recovery | PASS. A complete Git bundle was cloned and its HEAD matched the deployed base revision. |
| Real workspace backup | PASS. The supplied v2 checksum verified. The production importer preview left isolated storage empty. Replacement reproduced every language record and the selected ID exactly. Reload and the production export handler returned equivalent content. The check ran in memory and the supplied JSON is excluded from review and deployment assets. |
| Regression tests | PASS. All 20 repository test files passed, including lexical and morpheme links, legacy import, persistence, phonotactics, and generation. |
| Build | PASS. Compiled Tailwind CSS and bundled Flowbite JS loaded in Chrome. |
| Browser functional checks | PASS. Eight module landing views, word create/edit/details, exact long IPA after reload, two senses, linked concept coverage, grammar note persistence, search and reset, sorting and pagination, morphology generation, syllable pattern view, settings sections, and cancellation and removal with recovery checkpoint on disposable data. |
| Responsive | PASS for the eight landing views at 320, 375, 768, 1024 and 1440 CSS px with no page-level horizontal overflow. The disposable 240-entry Lexicon used 40 entries per page and included long IPA and a long definition. |
| Keyboard and contrast | PASS for the tested paths. Chrome exposed the labeled controls. Enter and Escape operated the mobile menu, Lexicon filters and storage popover. The word dialog focused the input, native validation kept focus on the missing required field, and Escape returned focus to Add a word. Focus outline was visible. Sampled body, secondary, action and destructive text measured 5.60:1 to 14.13:1. The focus outline measured 6.80:1 against sheet. |
| Remaining coverage | NOT TESTED. Assistive technology with a live screen reader, touch hardware, reduced-motion preference in a running browser, every specialized subview at every width, and Firefox/Safari. The preview does not establish full WCAG conformance. |

## Version 33 preview

This preview builds on the published Version 31 source (`4559b01`). The workspace gains a ninth navigation section, Orthography. Existing Phonology, Morphology, and historical tools remain available.

- Phonology opens with onset, nucleus, coda, and tone charts. Nucleus separates monophthongs, diphthongs, and triphthongs. Onset and coda provide separate consonant and cluster views. The selectable reference is a subset, with space for custom units and a link to the advanced inventory editor. Stage additions or removals for one category before saving. Removals retain the checkpoint safeguard. The same inventory and existing frequency tables still feed Morphology.
- Sound class suggestions use recognized IPA symbols already in the language. Staged suggestions can be edited in the existing editor before saving.
- The optional native autonym appears on Overview and in the language selector.
- Orthography has base mappings, contextual rules, and a scratchpad. The first enabled match at each source position wins. Base mappings use the longest match that does not consume a position with a contextual rule. Conflicting role-specific base spellings are flagged. Lexicon previews apply to the editor draft only after an explicit action.
- Historical Linguistics uses its existing rule engine and adds a single-word scratchpad plus a source-to-result table with intermediate steps. Descendant creation remains explicit.
- The workspace keeps its existing key and schema envelope. Autonym and contextual spelling rules are optional fields. Generator engines and replay behavior were not edited.

The production build and all 21 test files passed. The supplied Version 31 backup passed an isolated import, exact language-record comparison, reload, and re-export. Tests cover the new fields and rejection of invalid rule references. In Chrome, the checks covered staged diphthongs, role/category navigation, saved classes, contextual spelling and explicit application, shared base mappings, autonym and rules after reload, historical traces, and the batch comparison. The affected Phonology, Orthography, Historical Linguistics and Settings views had no page-level horizontal overflow at 320, 375, 768, 1024 and 1440 CSS px. The wide reference matrices scroll inside the page. Live assistive technology, touch hardware and additional browser engines were not tested.
