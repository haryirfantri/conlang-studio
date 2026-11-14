# Conlang Studio

Current unpublished preview: Version 46. Build with `npm ci && npm run build`; run `npm test`, then `npm run check:release -- qa/v46-browser.json` against matching browser evidence. Edit `ui/shell.html` for shell markup/script order; the production `dist/index.html` and single `dist/application.js` are generated. See [v46 implementation and limits](docs/V46-IMPLEMENTATION-AND-LIMITS.md).

A standalone browser-local conlang workbench. Serve `dist/` with a static server. Site identity is in `.openai/hosting.json`.

The Formation & frequencies editor uses compiled, prefixed Tailwind utilities without a global CSS reset. After changing its utility classes, run `npm ci` and `npm run build:frequency-css`, then commit the generated stylesheet. The checked-in `dist/` runs without npm or a build step.

## Morpheme Lab

`dist/morphology.js` contains the pure generator. `lab.js` provides inventory, positional frequency, generation, trace, and CSV views. Each language has one shared sound system. There are no bundled language presets or external spreadsheet dependencies.

Inventories distinguish single/double/triple onsets, nuclei and codas, and optional tones. Each of four positions has independent syllable-form, component-size, individual-sound, and tone frequencies:

- Monosyllabic: the only syllable of a one-syllable morpheme.
- Initial: first syllable of a longer morpheme.
- Middle: syllables between first and last.
- Final: last syllable of a longer morpheme.

Each position can enable V, VK, CV, and CVK forms. Set unwanted forms to 0. Morpheme length supports 1–10 syllables.

Configuration version 2 adds `mono` rule tables. Version 1 data is upgraded once by deeply copying every initial table into its corresponding monosyllabic table. Initial settings and all other sound data stay intact. Previously ineffective onsetless forms for middle/final positions migrate to frequency 0, preserving existing effective behavior; they can now be enabled. Upgrades run for browser records and JSON imports. Repeated completion never overwrites independent monosyllabic edits.

A frequency gives admission probability frequency/10 for a candidate, followed by uniform selection among admitted candidates. Empty draws are retried. Each table builds 10 fresh results for each candidate morpheme. Three-step samples pool indices, fixed two-step uses syllable indices, dynamic two-step advances by each table's use, and hybrid selects these per stage. Morpheme length progresses by batch index in fixed mode. All-zero tone tables mean no tone. Other empty required tables fail visibly.

Phonetic tone is appended to the syllable. Written tone follows its nucleus transcription. Empty transcriptions are supported. Seeds repeat batches with unchanged settings. The active inventory and available patterns are edited in Sounds & Patterns and shared with Morpheme Lab.

The canonical workspace uses `conlang-studio-canonical-v1`; the older `kedimensian-conlang-v1` key is legacy input, not the current authoritative store. JSON export/import includes all four positions; old exports are accepted and imports add copies. Previously created languages remain user data. Generated batches are temporary, with CSV export. There is no cross-device sync.

## Checks

Run `node tests/morphology.cjs` and syntax checks for scripts in `dist/`. Tests cover all generation modes, position-specific generation, independent rules at every level, deep and idempotent legacy migration, transcription/tone placement, JSON round-trip, excluded choices, invalid configurations, and removal of bundled presets.

## Vocabulary research workflow

Random per morpheme selects one of three-step, fixed two-step, dynamic two-step, and hybrid with equal probability for each requested morpheme. Hybrid uses its configured per-stage settings. A separate seeded stream selects methods, so a seed repeats the method schedule as well as generated forms. Repeats are permitted; batches need not have an even method split. Each result records its selected method.

Sequence constraints use literal phonetic text, excluding tone marks, with three scopes: anywhere in the morpheme, within an individual syllable, and across a boundary (`left|right`). A rejected candidate resamples pools, retaining its selected method, for at most 60 attempts per requested form. Diagnostics group blocked constraints and missing/disabled required tables; their controls link to the relevant editor. No partial morphemes are emitted.

Generated batches expose observed frequencies for morpheme length, syllable form, sound/cluster selections, and methods. These are accepted-sample frequencies, not admission frequencies. With repeats disabled they summarize distinct accepted forms, so they are not unrestricted frequency samples. Keep pins a form; Reject marks it for review. Named saved batches retain results, reviews, seed, and the configuration used. Comparisons show frequencies and overlap among distinct phonetic forms. Opening a batch views its original results; generating again uses the current controls.

The morpheme bank stores editable written/phonetic forms, root/prefix/suffix/particle/other type, meaning, and notes. The word builder arranges an explicit sequence of entries. Ordered literal boundary rules transform phonetic forms and written forms independently; the first enabled matching rule per boundary and channel applies. A replacement may be empty. The construction trace explains each applied change, and a built word can be sent to the dictionary. This is an explicit concatenation and boundary-transformation tool, not an automatic inflection or grammatical parser.

Named sound-system snapshots retain all inventories, rule tables, constraints, method and hybrid settings. Comparison uses a shared seed and shows configuration differences and samples. Restore first saves the current system as a recovery snapshot; it leaves bank, dictionary, and saved batches intact.

Research data is stored per language in `language.studio`. It includes pinned forms, saved batches, bank entries, snapshots, and boundary rules. It is included in ordinary JSON workspace export/import. The import handler validates all incoming languages before appending any, preserving older workspace exports. Generated batches are temporary until explicitly saved; pinned forms and all other saved records persist in the same browser. There are no external account dependencies.

Additional checks: `node tests/studio.cjs` tests random methods/replay, frequency totals, constraint scopes and bounded retries, diagnostic keys, boundary transformations and priority, snapshot differences and research-data round-trip. `node tests/import.cjs` exercises the real workspace import handler, including legacy imports and atomic rejection of invalid research data.

## Repeat handling

Each candidate builds fresh randomization pools in all five modes. Fixed and dynamic indices apply within a candidate; they no longer select repeatedly from the same batch-wide pool. This fixes the previous lockstep repetition, independently of duplicate filtering.

New generation defaults to `allowRepeats: false`. Pronunciations, normalized to Unicode NFC and including tones, define identity within a batch. Different written forms, syllable boundaries, or method labels do not make an identical pronunciation distinct. Duplicate candidates are retried with fresh pools while preserving the selected method for that requested morpheme. After 60 unsuccessful attempts for an output slot, a duplicate-related shortage ends the batch and returns its distinct accepted forms with an explanation. This is a search limit, not a proof that all possible forms have been exhausted. Constraint-only failures retain their bounded per-slot retry behavior.

The generation form exposes Allow repeats within this batch for unrestricted frequency sampling. It is stored with language generation settings, snapshots, and saved-batch configurations, and participates in snapshot differences. Older configurations default to repeat avoidance when used for new generation. Earlier saved results are unchanged and labeled as generated by an earlier version; new saved batches record `generationVersion: 2`, errors, and duplicate-skip counts. Reopening or reviewing a partial batch retains its shortage explanation.

Seed replay remains deterministic with the corrected algorithm, including method choices and retries. Identical seeds and settings intentionally reproduce the same batch across separate runs. Repeat avoidance applies within a batch, not across past batches or the language’s dictionary. Seeds from earlier generator versions may produce different new output.

`node tests/repeats.cjs` covers all five methods with and without filtering, exact one-/two-form spaces, shortages, Unicode aliases, constraints, deterministic replay, and legacy/default repeat-policy handling.

## Visual system

`dist/studio.css` provides the linguistic-atlas design: ink navy navigation, warm ivory pages, copper actions, large serif word forms, and IPA font fallbacks. Lab navigation is grouped into Explore, Design, and Develop. The generator’s sound palette reads the current inventory and positional frequencies; it contains no example language data. Result construction blocks are rendered from actual syllable parts, with consistent onset/nucleus/coda/tone colors and visible text labels. Detailed construction tables remain available.

Shared typography, forms, tables, dialogs, and responsive rules style the dictionary, grammar notebook, settings, bank, builder, comparisons, and snapshots. The design uses system fonts and CSS rather than external assets. Color is supplemented by role labels and focus outlines; reduced-motion preferences disable transitions. Navigation and delegated review actions run in the capture phase so they remain responsive when another handler stops click bubbling.

## Shared sound system and linguistic organization

Sounds & Patterns is the sole editor for phoneme inventories, transcription pairs, consonant/vowel clusters, tones, and globally available syllable patterns. Morpheme Lab shows a read-only summary with an Edit in Sounds & Patterns link, and controls morpheme length, positional frequencies, constraints and generation. The independent quick generator has been removed; overview summaries and all active generation read the shared configuration.

For backward compatibility, the one active configuration is stored in `language.lab`; it is not copied into a second sound-system object. `sound-system.js` owns migration and summaries; `sounds.js` renders the Sounds & Patterns editors. `allowedForms` masks syllable selection in every generation method. Disabling a global pattern preserves its positional weights; the Lab editor disables those frequency fields until the pattern is available again. Enabling a pattern does not automatically assign it a positive positional frequency. Snapshots restore the shared inventory, masks, and frequencies together.

On first load and import, legacy quick-only languages initialize the shared configuration from their previous values. When a detailed Lab configuration already exists, its inventory, transcription and frequencies remain active. Previous quick settings are retained under `soundMigration.archive`, and the former top-level sound fields are removed. Differences are flagged for review in Sounds & Patterns. Users can add missing legacy sounds at frequency 0 without overwriting existing mappings, or mark the active system reviewed; the archive remains available in both cases. Complex former quick templates that cannot be represented directly are flagged and retained for review.

Workspace backups retain the active configuration, pattern availability, migration archive and review status, as well as dictionary and research data. `node tests/sounds.cjs` covers quick-only/conflicting migrations, preservation and idempotence, shared snapshot restore, pattern masks across all methods, and archive round-trip. `tests/import.cjs` also verifies the real import handler preserves review records and the shared configuration.

## Linguistic development and recovery update

Engine 4.0.0 adds explicit phoneme tokens and class/context bans, with frozen engines for versioned replay. `linguistics-core.js` provides deterministic ordered sound changes, conditional allomorph selection, and inflection/derivation realization. `language-tools.js` exposes morphology, history, recovery, and portable exports. `workspace-core.js` validates versioned envelopes and detects corruption; `recovery.js` maintains IndexedDB checkpoints. Existing localStorage key and older import formats are preserved. Cloud sync remains unconfigured; export JSON for cross-device backups.

The user-facing format specification is `dist/data-format.md`. Executable archive files are immutable: bump the engine and dependency version and add a new archive before changing generation behavior. Legacy batches without an executable version never claim exact replay. Run all `tests/*.cjs` with Node. New regression coverage includes 36,000 probability samples, 8,000 random-method choices, token boundaries, contextual rules, allomorph/paradigm realization, archived-engine replay, integrity failures, quarantine, and quota preservation.

## Bulk morpheme actions

Generated batches expose Keep all, Reject all, Add all to bank, and Add all to dictionary. Bulk review updates pinned forms and the active saved batch. Bulk additions include every displayed result, including rejected forms. `bulk-actions.js` samples editable English meaning suggestions from built-in lists; dictionary additions first choose a part of speech and then a compatible meaning. These lexical choices are independent of the phonological generation seed. Bank additions default to roots. Entries retain `sourceResultId` and `meaningSource` metadata, so repeating an action for the same saved results skips existing additions and preserves edits. A newly generated batch has new result IDs, even with a repeated seed. JSON transfer preserves this provenance. `tests/bulk-actions.cjs` exercises review synchronization, duplicate-action protection, lexical matching, and backup round-trip.

## List management

Saved & Compare manages saved batches and pinned forms independently; the bank and dictionary have the same individual/selected/all removal controls. Selection checkboxes and Select all visible honor the current search; Remove all explicitly covers the entire language list. Every removal uses a nonmutating preview and a confirmation dialog, then saves a named whole-workspace recovery checkpoint before committing a copy to localStorage. Checkpoint or persistence failures preserve current data. Removing pinned forms clears matching kept reviews, but retains generation results. Removing batches preserves pins. Removing bank entries also removes dependent paradigm rows and any resulting empty definitions, with counts shown before confirmation; dictionary words and their etymology remain. Comparison choices, active batch links, and builder references are cleaned up. Regression coverage: `tests/removal.cjs`.

## Manual lexical suggestions

Bank and dictionary dialogs offer independent Randomize buttons for meaning, type/part of speech, and notes, plus Randomize all. `lexical-suggestions.js` chooses built-in meaning prompts compatible with the selected category; all chooses the category first. Individual buttons preserve every other field, including the spelling and pronunciation. `suggestion-ui.js` changes only the unsaved dialog draft, so Cancel discards suggestions and Save persists normal editable fields. Notes are creative usage prompts; dictionary etymologies explicitly say they are invented suggestions. This does not run phonological rules, change generation seeds, or alter bulk-add behavior. These controls are also available when editing existing entries. Regression coverage: `tests/lexical-suggestions.cjs` exercises independent fields, compatibility, form preservation, and the actual UI adapter.

## Morpheme word status and linked lexicon records

The bank form has independent `canStandAlone` and `alsoSaveToDictionary` flags. Checking standalone selects dictionary saving; unchecking either does not force the other to change. Legacy entries remain unclassified until edited. Enabled dictionary saving creates one reciprocal link via bank `dictionaryEntryId` and word `morphemeId`; subsequent bank saves update that entry rather than duplicating it. Word form, pronunciation, meaning and notes synchronize both ways. Morpheme type and lexicon part of speech remain separate; the bank form exposes a lexicon POS selector when saving there. Unchecking dictionary saving unlinks and preserves the word. Removing either record preserves and unlinks the other. JSON import remaps word IDs in the links; structured CSV exports include status/link fields. Invalid empty pronunciation edits to linked words are rejected before changing either record.

Navigation now uses Phonology, Morphology, Lexicon, Grammar, and Linguistic tools. Historical linguistics and Inflection & derivation label the relevant tool panels; Word formation labels composition. Internal route IDs, existing storage keys, historical notes, and archived engines are preserved. `tests/morpheme-links.cjs` covers checkbox events, link creation/update, two-way editing, unlinking, removal, import mapping and pronunciation validation.

## Bulk bank and lexicon transfer

Generated forms → Add all to lexicon now creates linked bank and lexicon records together. New pairs share their random meaning/notes and receive a compatible random part of speech. Source IDs reuse existing bank or legacy lexicon entries, and repeated clicks skip already linked pairs. The bank offers Add selected to lexicon and Add all to lexicon, sharing the existing selection checkboxes. All covers the entire bank, including search-hidden rows. Transfers retain existing meanings, notes, morpheme types, and standalone status; unknown part of speech defaults to other. Conflicting older independent records are left unchanged with a visible review notice. Both arrays are prepared on a copy and persisted in one workspace write before changing live state, preventing partial transfers on quota failure. Manual generated-form additions now retain source result IDs for subsequent reuse. Regression tests: tests/lexicon-transfer.cjs.

All rendered tables share ascending/descending column sorting, combined column filters, a visible-row count, and Reset table. Tables without an existing list search also have an all-column filter. Table views are scoped to the language and section for the current session; they do not reorder saved records or change rule priority. Select all visible respects table filters; whole-list actions still apply to the entire list.

Vocabulary planning lives in **Lexicon → Vocabulary priorities**. The first stage has the 100 Swadesh concepts, followed by separate everyday and grammatical extensions and per-language custom concepts. Priority suggestions choose an uncovered concept from the earliest eligible stage, then High/Normal/Low; Random samples all eligible stages. Skip excludes a concept. Explicit links in either the bank or lexicon, and possible exact-gloss legacy matches, reserve concepts unless covered suggestions are enabled. Coverage itself counts explicit links only. Bulk additions reserve concepts sequentially and fail without saving partial results if there are not enough eligible targets. Add custom concepts or enable covered suggestions when needed.

Both entry editors support multiple senses. Every sense has a stable local ID, an optional concept ID, a short gloss, a definition, a grammatical function, and structured examples (language text, translation, optional interlinear gloss). The original `meaning` field remains the primary gloss for compatibility. Existing meanings are not reinterpreted or rewritten; older records show as one unlinked sense in the editor. Exact gloss matches in the planner are review suggestions, not automatic semantic assignments. Word classes accept language-specific labels. Concept starters supply an editable gloss, definition/function and suggested class; they do not invent language sentences. Per-field randomization preserves additional senses and examples, which should be reviewed when a primary meaning changes.

Senses, examples and notes synchronize on reciprocal bank/lexicon links. JSON exports retain priority settings/custom concepts and all senses; imports validate concept references before merging. The Lexicon CSV has one row per sense. Structured recovery CSVs append `senses_json` and preserve the existing morphology/etymology columns. Manual lexical saves, bank bulk additions, and generated lexicon transfers prepare and persist complete plans before changing active state.

Swadesh concept inventory reference: [Concepticon, Swadesh 1955 100](https://concepticon.clld.org/contributions/Swadesh-1955-100), List and colleagues, CC BY 4.0. Local concept IDs and disambiguated gloss labels are used; starter definitions and everyday/grammar extensions are original tool content, intended for adaptation to each language.

Generated forms offer Cards, Table and Compact list views, remembered per language. Stable-ID selections survive sorting, filtering, review, exclusion and view changes. Select all visible respects filters; selected actions include hidden selections. Add selected to lexicon uses the same paired bank/lexicon plan as Add all. Selected reviews preserve every other result in a saved batch. Replacing a batch clears obsolete selections; selections remain transient.

**Morphology → Explore → Exclusion** manages whole-pronunciation exclusions per language. Exclude is independent of Reject and never deletes existing pins, batches or lexical records. Matching ignores whitespace and Unicode composition differences, but retains case and tones; other spellings of the same pronunciation are blocked too. Manual exclusions support an optional reason. Individual, selected and whole-list removal permit future generation again and use recovery checkpoints. Active exclusions apply to every generation method, repeats mode, and new snapshot-comparison samples.

Engine 5.0.0 records effective `excludedPhonetics` in each new batch configuration for exact historical replay. Frozen engines 3.0.0 and 4.0.0 stay unchanged. Exclusion shortages are bounded and explained, rather than returning forbidden forms. Exclusions and view preferences round-trip through workspace/language JSON; results CSV includes the active exclusion status.

Exact spelling-and-pronunciation matches from generated Add all/Add selected, new manual entries, and bank-to-lexicon transfers now go to **Lexicon → Match review**. Nonmatching additions proceed in the same atomic plan; matches are persisted rather than interrupting the batch. Matching normalizes spelling to NFC and trims outer whitespace; pronunciation ignores whitespace and Unicode composition, preserving case and tones. Similar spellings, homographs with different pronunciations, and differently spelled homophones are separate.

A pending proposal retains its suggested sense(s), class and notes until reviewed. Choose **Skip**, **Add as another sense**, or **Keep as a separate entry**; choose the intended existing record when several homonyms match. Proposals can be edited before deciding. Add-sense keeps existing primary meanings, notes, class/type, examples, free-word status and IDs. It appends only genuinely new sense payloads to the chosen record and its reciprocal partner, and creates a missing partner when a generated addition needs it. A bank-transfer source already in the bank is preserved when another existing entry is chosen. Incoming notes remain accessible in decision history; no relatedness or semantic equivalence is inferred automatically.

Skipped source requests remain skipped on retry and can be reopened from history. Added/merged result IDs are retained in `sourceResultIds` so retries do not create another record or sense. New source IDs from a later generation still require their own decision. Pending proposals reserve their vocabulary concepts. If no unused concept is available for an exact match, its proposal explicitly copies the existing meaning and invites editing rather than blocking review. Review data, history and aliases survive JSON exports/imports; imported word references are remapped. Existing historical duplicates are not silently consolidated.

## Version 42 — compatible semantic proposals (unpublished)

Semantics now keeps realization preferences separate from canonical concept identity. `concept-suggestion-profiles.js` supplies an explicit editorial starter review for the unchanged 95 lexical and 11 grammatical Core concepts. Other built-in concepts are unreviewed; custom concepts use their explicitly supplied class as a root starter. These defaults are prompts, not typological validation.

Concept details → Suggestion combinations → Edit for this language supports complete type/class/contribution combinations, custom classes, removal, disabling (empty list), and restoration. The optional `vocabulary.suggestionProfiles` map replaces starters per concept and is validated on imports/saves. It changes future proposals only; no migration or record rewriting occurs. Bound affixes default to `not applicable`, particles to particle, and person roots to pronoun. No subject/object/possessor role is inferred from a generic person value. `other` is excluded from automatic proposals unless explicitly enabled for that concept by a language override (random type selection also requires positive assignment weight).

Manual and bulk randomization select whole compatible tuples. Explicit class/type choices constrain the pool; shape frequencies rank the remaining tuples only when that classification is randomized. For both randomized fields the joint weight is type score × class score (bound N/A contributes 1). Vocabulary stage and priority apply after incompatible/zero-weight choices are removed. Zero compatible weight/unreviewed pools produce meaning drafts; the algorithm never falls back to an arbitrary Other. There is no inferred classification when a random proposal is unresolved. Form text, IPA, sound generation, seeds and replay are unchanged.

Version 41 baseline: commit `9cd550099c1a7634c4bb92cb6d18b297c6aae0a8`. No dependency changes; run `npm ci`, `npm run build`, `npm test` with the pinned lockfile. Production persistence keys and import/export formats are retained. The standalone preview uses its own storage namespace.

## Version 43 — consistent proposals and explicit recovery (unpublished)

Fixes all seven Version 42 evaluation findings. Normal entry, generated additions, meaning drafts and incoming matches share `Semantics.select`/`proposalFields` and explicit class strategy requests. Meaning-only suggestions constrain displayed categories; the separate complete-suggestion action previews a coherent classification with meaning. Literal labels such as `random` are not strategies. Matching and weight lookup use the same case-sensitive category identity (canonical Unicode and outer spacing ignored without rewriting stored labels).

Unassigned drafts retain an absent type until the user chooses one or applies a complete proposal. Completion requires a concrete type and routes bound forms to the bank. Fixed affix selection defaults to eligible active lists; grammar-only remains an optional filter. Eligibility feedback reports real class/shape feasibility before batch reservations. Random assignment chooses unique feasible types by score, then unique feasible classes by score, then a concept by stage/priority and a realization alternative. Concept/alternative multiplicity does not alter category scores.

Contribution alternatives carry stable IDs (deterministic in-memory compatibility IDs for old configurations), allow distinct roles with the same type/class, appear in pairing previews, and save as `semanticProposal` origin snapshots. They do not replace catalog definitions/functions or reclassify saved entries. Optional manual shape inputs persist and reopen; explicit reciprocal saves copy supplied shape metadata. Profile classes appear in assignment category choices. The small combinations table omits generic filters, and Other is labelled separately from free-word status.

The random batch path shares one working plan rather than cloning the complete language in recursive per-form plans. Existing atomic commit and stale-state protection remain. New fields are additive under workspace schema 2; persistence keys and generator algorithms remain unchanged. Baseline: Version 42 commit `5cf7700ec9562d5b3887c27740da7be48f8efbd1`, with a verified recoverable source archive before edits.

Build: `npm run build` also synchronizes the downloadable data-format documentation. Tests: `npm test` includes `proposal-contract.cjs` (27 suites total). `tests/browser-semantic-regressions.mjs` contains repeatable CUA Tab UI scenarios, separate from Node tests; execute only against disposable preview languages. Browser runs and limits are recorded in `QA-V43.md`. No new dependencies or lockfile changes.

Standalone export: `node scripts/export-standalone.mjs 43 /absolute/path/Conlang-Studio-Version-43-Preview.html`. It inlines scripts/styles/fonts, retains notices and documentation, and uses a version-specific isolated preview workspace. It does not contain the testing workspace.
