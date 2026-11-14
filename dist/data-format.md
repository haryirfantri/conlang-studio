# Conlang Studio data format — workspace schema 2

## Files and portability

Workspace JSON has `{version:2, languages:[...], selected:"language-id", integrity:{algorithm:"fnv1a32",value:"..."}}`. Integrity checks detect accidental changes; they are not signatures, encryption, or a security guarantee. The checksum covers the envelope without `integrity`, using canonical JSON with sorted object keys, hashing UTF-16 code units with the FNV-1a 32-bit recurrence. Export a fresh file after editing in Studio. Schema 1 and original unversioned workspace imports remain supported. Unknown future schemas are rejected. Import validates all languages before adding any; imported languages and dictionary entries receive new IDs, and internal bank references stay together. Parent IDs in ancestry describe the source workspace and may refer to a language not included in a single-language export.

A single-language file has `{format:"conlang-studio-language",version:2,language:{...}}`. This form is intentionally editable and has no checksum. JSON import previews the file before writing. Add as copies remaps language and lexicon identifiers, including parent and lexeme references within the imported file. Full workspace JSON also supports explicit replacement, retaining original identifiers. Both operations save a local recovery checkpoint first. CSV is for analysis and interchange.

## Language records

`id`, `name`, `culture`, `description`, `order`, `stress`, `grammar`, `words`, and `lab` hold language identity and content. `soundMigration` preserves archived legacy quick-generator settings without creating a second active inventory. `studio` retains bank entries, kept forms, saved batches, snapshots, and literal boundary rules. `development` holds paradigms and historical sound changes. `ancestry` records a descendant's parent, rule sequence, phonology version, date, and inherited-inventory review flag. Word records may carry `features`, `morphology`, and `etymology` provenance.

## Shared generator configuration

`lab.version` is the generator configuration schema (currently 2), separate from the executable engine version. `inventory` has categories 1C/2C/3C, 1V/2V/3V, 1K/2K/3K and T. Each entry has `sound` (phonetic form), `text` (written form), optional `phonemes` (ordered unit IDs), and optional `segmentationReview`. Explicit units must concatenate to the pronunciation. Tones remain a separate overlay. Existing multi-sound entries migrate conservatively as one unit until reviewed.

`lab.phonology` schema 1 contains `phonemes:[{id,symbol}]`, `classes:[{name,members:[phonemeID]}]`, and `rules`. Symbols are NFC normalized; IDs are opaque references. No automatic IPA character splitting or feature classification is assumed.

Rules contain `{id,name,type,target,replacement,left,right,enabled}`. Type `ban` excludes a generated morpheme; type `replace` changes composed word forms. Patterns are space-separated units, `[ClassName]`, `*` (one unit), with `#` for a word edge in contexts. Replacement strings contain literal units only; empty means deletion. Each replacement rule scans left to right over that rule's input once; following rules see the updated output. Tones and spelling are outside these token rules. Literal boundary rules still act on written/phonetic strings before word sound changes.

`lab.rules` holds positional frequency tables, including independent mono/iS/mS/fS positions. Weights 0–10 are admission chances, followed by uniform choice among admitted rows; they are not normalized output percentages. `allowedForms`, `constraints`, `allowRepeats`, `method`, and `hybrid` retain their existing meanings. Uniqueness removes repeated NFC pronunciations within a batch. Bounded retries can return a short batch with diagnostics; they do not establish the theoretical capacity of the language.

## Optional native name and orthography

A language may have an optional `autonym` string of up to 100 characters. It is a display name and does not participate in identity, linking, or generation.

Optional `orthographyRules` are ordered records `{id,name,target,spelling,left,right,enabled}`. Targets use phoneme units, classes, and wildcards. Contexts may also use word edges. `spelling` is literal output; an empty string writes nothing. The preview scans the original IPA left to right, using the first enabled matching rule at each position. Base mappings come from the shared inventory, including tone mappings. Conflicting spellings and ambiguous or unknown IPA require review before application. Contextual rules are used by the scratchpad and the explicit Lexicon spelling action. They do not change stored entries, generated results, archived engines, or historical traces.

## Morphology and history

Bank entries include `{id,text,phonetic,type,meaning,notes,allomorphs?}`. Explicit spaces in a bank phonetic form disambiguate units. Allomorphs contain `{name,text,phonetic,left,right,features}`. The first matching variant wins, using feature equality and adjacent base-morpheme contexts before variant selection; otherwise the base form is used. No inference of grammatical categories or automatic syntax is performed.

`development:{version:1, paradigms:[], historyRules:[]}`. A paradigm has `{id,name,kind,rows}`; kind is inflection or derivation. A row has `{label,prefixes:[bankID],suffixes:[bankID],features:{key:value}}` around the selected root. Definitions use persistent IDs; the editor's m1/m2 shortcuts are display references only. Saved dictionary forms include their definition and variant/change trace.

Historical rules use the same ordered replacement semantics. A preview can create a separate descendant language from supplied forms, preserving source tokens and change traces. It does not rewrite the parent or automatically evolve generator inventories, frequencies, syntax, or orthography. Child spellings initially follow changed pronunciation; review inherited sound settings.

## Reproducibility

New batches save `engineVersion`, `config`, `seed`, `requested`, results, diagnostics, errors, and review metadata. Current engine: 4.0.0; token implementation: 1.0.0. Frozen engine code is retained under engines/. Exact replay uses the recorded executable and compares written forms, pronunciations, chosen methods, and syllable breakdowns. Older unversioned batches remain readable but cannot claim exact historical replay. Review IDs and labels are not regenerated output. The random method selects among three/fixed/dynamic/hybrid per requested morpheme; rejection and unique filtering may bias accepted distributions.

## CSV columns

Morphemes: id, written, phonetic, type, meaning, notes, allomorphs_json.
Dictionary: id, written, phonetic, meaning, part_of_speech, notes, features_json, morphology_json, etymology_json.
Generation results retain their separate results CSV. UTF-8 CSV uses quoted cells and guards formula-leading values with an apostrophe. JSON subfields use serialized JSON; other cells are plain text.

## Recovery and storage

Workspace writes use an atomic localStorage key with read-back verification and a retained valid recovery copy. Invalid JSON, checksum errors, and unsupported schemas pause saving and preserve the original. Resuming or restoring from recovery first quarantines the original. IndexedDB checkpoints save after edits, at most once per minute, retaining 12 automatic checkpoints plus named checkpoints. Restoring a checkpoint first saves a named copy of the active workspace. Both storage mechanisms are local to this browser and origin, can hit quota, and disappear when browser data is cleared. They are not external backups or cloud synchronization. Export JSON regularly for off-device copies. There is no configured cloud synchronization in this version.

## Bulk concept pairing

Bulk generation additions preview the chosen morpheme type, concept pool, and destination before saving. Roots use eligible lexical concepts. Prefixes and suffixes use Grammar extension concepts and go to the Morpheme Bank. Particles and standalone words can use eligible active lists or just the Grammar extension. Explicit grammar pairing uses each concept at most once per batch. Shortages become meaning drafts. Exact matches use the existing Match review workflow. Added records retain source-result provenance and concept-linked senses. Pairings do not affect the generation engine, seed, or archived results.

## List removal and references

Individual, selected, and whole-list removal are available for batches, pinned forms, bank morphemes, and dictionary entries. A named checkpoint of the whole workspace is saved before each confirmed removal. The checkpoint is local, and restoring it replaces the whole workspace with that saved state. Failure to create the checkpoint or persist the new workspace prevents removal. Unpinning marks matching kept results in saved batches unreviewed. Removing a batch does not remove its pinned forms or exported bank/dictionary entries. Bank removal also deletes paradigm rows referencing the removed affixes and deletes definitions left without rows, after displaying these effects for confirmation. Existing dictionary words and historical provenance are retained.

## Manual field suggestions

Bank and dictionary edit dialogs can randomize each descriptive field independently, or randomize all three. The controls populate an unsaved draft: saving writes the ordinary meaning, type/part-of-speech, and notes fields; cancelling discards it. Spelling and pronunciation are retained. Meaning-only suggestions follow the currently selected category. Randomize all chooses a category before generating compatible meaning and notes. Dictionary etymologies are explicitly labeled invented suggestions. These creative suggestions are independent of seed-based phonological generation and require no schema change.

## Morpheme word status and lexicon links

Optional bank fields: `canStandAlone` (boolean), `alsoSaveToDictionary` (boolean), `dictionaryEntryId` (lexicon word ID). A linked lexicon entry has `morphemeId` (bank ID). Checking standalone defaults dictionary saving on; either flag can then be changed independently. Legacy bank records without these fields receive no automatic linguistic classification or dictionary entries. New bank saves persist the explicit choices. Dictionary inclusion does not imply a free morpheme.

With dictionary saving enabled, written form, pronunciation, meaning and notes synchronize between the linked records on either editor's Save. Morpheme type and lexicon part of speech are independent. Repeated saves update the same linked lexicon entry. Unchecking dictionary saving preserves and unlinks that entry. Removing either record preserves and unlinks the other. Import regenerates lexicon IDs and remaps reciprocal links. Structured morpheme CSV appends can_stand_alone, also_save_to_lexicon, dictionary_entry_id; structured lexicon CSV appends morpheme_id. JSON remains the complete transfer format. Display names now use Phonology, Morphology, Lexicon, Grammar, and Linguistic tools; internal schema keys and executable versions remain stable.

## Bulk bank → lexicon and generated pairs

Generated Add all to lexicon creates both a bank morpheme and a reciprocal linked lexicon entry when needed. New pairs share random meaning and notes with a compatible part of speech. Transfers reuse sourceResultId and existing reciprocal links, preserving edits and avoiding repeated additions. Bank Add selected/all to lexicon copies existing fields; recognized meanings can suggest a matching part of speech, otherwise it starts as other. Standalone status is preserved, never inferred from lexicon inclusion. Existing conflicting independent records are not overwritten and appear in a review notice. Both lists are persisted atomically in one workspace write. All in the bank means the whole bank, while selected follows the existing checkbox selection, including any selected rows hidden by a later search.

## Concepts and meanings

Workspace schema remains version 2. Optional per-language `vocabulary` has its own version 1:

```json
{"version":1,"mode":"priority","allowCovered":false,"priorities":{"swadesh100-076":1},"custom":[]}
```

`mode` is `priority` or `random`. Priorities are 1 (High), 2 (Normal/default), 3 (Low), 0 (Skip). Priority mode selects the earliest eligible stage before applying priority. Built-in local IDs start with `swadesh100-`, `everyday-`, or `grammar-`; these suffixes are local IDs, not Concepticon list-item numbers. Custom concepts have a `custom-` ID, `source: "custom"`, `label`, `gloss`, `pos`, `definition`, `function` and `tier` (1 Core, 2 Expanded, 3 Culture/custom). Custom concept IDs are scoped to a language and remain stable during language import. Swadesh inventory reference and attribution are in Semantics → Concepts and source data.

Bank and lexicon entries may have `senses` (1–50), in order. The first sense's `gloss` equals the compatibility `meaning` field. Each sense has `id`, `conceptId` (empty for an unlinked meaning), `gloss`, `definition`, `function`, and `examples`. Sense IDs must be unique within an entry. Examples are objects with `text`, `translation`, and optional-content `gloss` strings; both sentence text and translation are required for a saved example. There may be up to 50 examples per sense. Glosses are capped at 400 characters, definitions/functions/example strings at 6000. Concept IDs must reference a built-in concept or a custom concept in the same language. Multiple senses can cover multiple concepts; a concept may also have multiple lexical realizations. Word classes are editable strings up to 80 characters. Bank `lexiconPos` retains a suggested or linked lexicon class without changing morpheme type or free-word status.

Legacy entries without `senses` stay unchanged on load and are presented as one unlinked sense when edited. Definitions and grammatical functions are not inferred as facts from old translations. The planner flags exact-gloss matches separately for review. Senses and examples synchronize with other shared fields on reciprocal bank/lexicon links. New `meaningSource: "concept-suggestion"` marks automatic concept-based suggestions; edited definitions remain user-controlled.

JSON preserves vocabulary settings and rich senses. Lexicon CSV emits one row per sense with concept, definition, function and examples JSON. Structured morpheme/lexicon recovery CSVs retain their old fields and append `senses_json`; morpheme CSV also includes a lexicon class hint. JSON is the supported full-fidelity import format.

## Generation exclusions and views

Optional language `morphemeExclusions` holds up to 5000 records: `id`, `text`, `phonetic`, `reason`, `created` (ISO timestamp), optional `sourceResultId`. IDs and canonical pronunciations must be unique within a language. Identity removes whitespace and normalizes NFC, retaining case and tone distinctions. Text/pronunciation strings are capped at 2000 characters, reason at 1000. Missing means no exclusions; rejected reviews are never automatically converted into exclusions.

Optional language `generatedFormsView` is `cards`, `table`, or `list` (default cards). Selected result IDs and filters are transient, while exclusions and view preferences survive JSON export/import.

Engine 5.0.0 accepts optional config `excludedPhonetics` (up to 5000 strings). Live generation and comparison sampling capture the active list; shared sound settings and historical configurations stay unchanged. Saved batches retain this snapshot for replay using their frozen engine. Diagnostics add `excludedSkipped` and kind `exclusion`; shortages stop after bounded retries. Results CSV appends `Currently excluded` based on the active list at export time.

## Exact-form addition review

Optional language `additionReview` is version 1 with `pending` (up to 1000) and `resolved` (up to 10000) arrays. Each item has `id`, source-request `key`, `origin` (`generated`, `manual`, `bank-transfer`), `destination` (`bank`, `dictionary` for a bank/lexicon pair, or `word` for an independent manual lexicon entry), `created`, and a `proposed` record retaining text, pronunciation, meaning, class/type, notes and optional senses. Optional `sourceId` and `sourceBankId` retain provenance. Resolved items add `action` (`skip`, `sense`, `separate`), `resolvedAt`, and any resulting `bankId`/`wordId`. The full proposal is retained for decision history. Word target IDs are remapped during language import; bank and source-result IDs remain language-scoped.

Entry `sourceResultIds` is an optional unique string array in addition to legacy `sourceResultId`. It records aliases from generated results merged as senses and prevents retry duplication. Shared aliases are carried by reciprocal bank/lexicon pairs. Review proposals use the same validated sense/concept schema as stored entries. Missing review data means no pending decisions and does not reinterpret old records. Similarity never triggers automatic merging; only exact normalized spelling AND pronunciation become review candidates.


## Meaning drafts and linked examples

Optional `additionReview.drafts` holds generated forms awaiting manual meaning assignment. Each draft stores its `id`, `sourceId`, `destination`, written `text`, `phonetic` form, and `notes`. Optional `type` and `canStandAlone` retain bulk-add choices; older drafts default to root and non-standalone. Prefix and suffix drafts go to the bank. Completing a draft creates the requested entry or queues an exact match for review. Drafts are included in JSON backups.

Optional `grammarExamples` contains records with `id`, `text`, `gloss`, `translation`, and a list of lexicon `wordIds`. A language import remaps those IDs. Removing a linked word removes its reference from the example.

A descendant entry can carry an `inheritanceReview` object. The `senses` flag marks inherited definitions, concept links, and examples for review. A nonempty `pronunciation` string describes a source pronunciation that could not be transformed. Etymology records preserve source spelling and the sound-change trace. Descendants retain referenced custom concepts and begin with Swadesh 100 as their active built-in list.

Workspace writes enforce the 100-language limit before saving. A tab whose stored workspace has changed must reload to resume writes. Save operations use a per-workspace lock in browsers that support Web Locks.


## Recorded morphological composition

Lexicon entries can store a `composition` object with headword `analyses`, additional `forms`, retired-analysis `history`, and a `review` flag. Each analysis records ordered bank IDs in `components`, an `altered` flag, and a `note`. Additional forms have their own stable ID, spelling, pronunciation, label, analyses, and review flag. The JSON export preserves active analyses and historical snapshots.

Removing a bank morpheme automatically removes a lexeme only when its sole recorded analysis is that unchanged morpheme and it has no additional forms. Other dependencies appear in the removal preview. General reciprocal links from older workspaces require classification. Retired analyses keep a snapshot of their components, including spelling and pronunciation, without depending on a live bank record.

## Semantic suggestion combinations and provenance (Version 43)

`vocabulary.suggestionProfiles` is an optional map from existing concept IDs to arrays of `{id?, type, pos, contribution}`. An empty array disables automatic proposals for that concept. Omission retains its reviewed catalog starter, where available. Legacy arrays without IDs remain readable; a deterministic identifier is resolved in memory, without rewriting the workspace. Explicitly edited alternatives retain stable IDs. Distinct contributions may share a type/class; duplicate identical realizations and duplicate IDs within a concept are rejected. Contribution notes describe a language-configured realization; they never silently replace a canonical definition or grammatical function.

`pos` is a literal class label. Categories are case-sensitive; surrounding whitespace and Unicode canonical equivalence are ignored consistently when matching labels and looking up weights. Strategy values are carried separately from labels. Thus a custom class named `random` remains an explicit label. `not applicable` describes a bound form without a lexical class. Automatic Other proposals require an explicit language override and, when type is randomized, a positive type score.

New suggested records may carry `semanticProposal:{version:1, conceptId, combinationId, type, pos, contribution}`. This is a snapshot of suggestion origin, not a constraint on later manual edits or a live reference that reclassifies a saved entry when its profile changes. Linked bank/lexicon additions retain the same snapshot. Its structure is validated on import; historical records without it remain valid. User-authored definitions, examples and sense IDs remain separate.

Meaning drafts may intentionally omit `type` when classification is unresolved. The editor displays Unassigned, and completion requires a concrete type. Bound types complete to the bank only. Existing known draft types remain usable. Suggestions in drafts and incoming matches constrain the displayed type/class; an explicit complete-suggestion action can propose a coherent classification together with meaning.

## Assignment frequencies and optional form shape

`assignmentFrequencies:{version:1, types:{label:profile}, classes:{label:profile}}` is optional. A profile contains `base`, `lengths` (syllable-count keys 1–10), and `structures` (C/V patterns). Factors are nonnegative weights up to 100. Unspecified factors are 1, except Other type's default base of 0. Score = base × count factor × each syllable structure factor. Repeated structures contribute repeatedly. These weights never change form generation, seeds, written forms, IPA or stored constructions.

During randomized additions, first remove incompatible or zero-weight alternatives. Choose a feasible type by its score, then a feasible word class by its score, each category counted once. Choose a compatible concept using the language's stage/priority policy, then choose a realization alternative. More concepts or alternatives do not multiply a category's score. `not applicable` has no lexical class score. Explicit classifications bypass their corresponding scores. Covered/reserved concepts can reduce the feasible set as a batch is planned; unavailable proposals stay drafts.

`classificationShape:{count,structures}` is optional metadata on entries/proposals/drafts. `count` is 0 (unknown) or 1–10; `structures` is empty or contains one C/V pattern per syllable. Generated forms retain their actual construction; IPA is never automatically segmented. Optional manual shape inputs are saved with the entry and restored on edit. This metadata describes the form; it does not alter spelling or pronunciation. Linked records receive the supplied shape when explicitly saved together.

All these fields are additive under workspace schema 2. Import/export retains them, and older workspaces without them remain supported. No saved entries, canonical concept IDs, definitions, Core membership or persistence keys are migrated by this release.
