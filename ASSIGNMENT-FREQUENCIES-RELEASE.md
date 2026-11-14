# Assignment frequencies — corrected implementation (unpublished)

Supersedes the generator-facing design in Version 40. Baseline source: 83281f651c52b8a62c7a72f5c628776d09d2ba2b. Live site remains Version 38.

## Boundary
The original Morphology.generate engine and runLabGeneration handler from Version 39 are restored, unchanged. Form generation and editor form suggestions never read assignment weights. The Formation profile selector and profile editor are removed. Version 40 profile data and its replay wrapper are retained solely for recoverability of previous preview backups/batches; no new typed generation is offered.

## Corrected workflow
Generate forms first. During addition to Morpheme Bank / Lexicon, Random type and Random word class use an existing form's count and C/V structures. Explicit choices bypass assignment weights, including explicit zero-weight categories. Preview shows concrete type, word class, gloss and destination; filtering does not reroll and Save commits the reviewed plan. Bound generated affixes remain bank-only. No existing committed record is reclassified automatically.

Morphology -> Assignment frequencies contains independent Morpheme types and Word classes groups, custom class labels, a base weight, weights for 1–10 syllables, and extensible C/V structure rules. Relative category score = base * count weight * each syllable's structure weight, once per occurrence. Unspecified factors are 1. Other type has base 0 until explicitly enabled, preserving the earlier four-type Random default. Category scores are normalized per form, not percentages of the generator's output. All-zero matches produce a visible error, with explicit selection available instead of silent fallback.

Shapes come from recorded generation parts (including clusters and multi-vowel nuclei), never guessed from spelling or IPA. New-entry editors allow optional manually supplied count/structures; otherwise only base weights apply. New-entry random type/class/all controls use these weights. Existing-record random controls keep their prior explicit draft behavior without applying the new assignment profiles.

Additive optional fields: language.assignmentFrequencies={version:1,types:{label:{base,lengths,structures}},classes:{label:{base,lengths,structures}}}; generated addition records may retain classificationShape={count,structures}. Draft classes and shapes survive completion. Schema versions, production storage keys, IDs, source provenance, original forms, IPA, inventories and linguistic algorithms remain unchanged. No migrations or real data resets.

## Validation
Production build; 25 regression scripts including weighted assignment, 5,000-draw frequency check, syllable-count and structure effects, custom and unusual class labels, explicit bypass, impossible zero-weight handling, atomic previews, unchanged source forms/IPA, meaning-draft fallback, import/export preservation and whole-import rejection on malformed weights. Historical Version 40 batch replay remains tested.

Isolated Chrome: generated six forms using fixed seed; edited assignment settings; regenerated same seed and compared entire results table (identical). Random assignment produced configured Prefix + verb, preserved preview across filters and saved bank-only. After reload, a separate batch with explicit Root (base 0) and Random class produced six verb Lexicon entries; all persisted after reload. New manual word class randomization changed noun -> verb while its spelling and IPA stayed unchanged. No production browser data was edited.

Not repeated: complete five-width matrix, full keyboard suite, screen readers, Safari/Firefox. No dependency changes. Preview weights used in tests are local disposable data and are not seeded into the delivered app.
