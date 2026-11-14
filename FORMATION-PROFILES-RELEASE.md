# Type formation profiles — first stage (unpublished)

Baseline: unpublished Version 39, commit 94c4008c4c8018ca5abca949acc7013b22d4a363. Live Version 38 remains unchanged.

Morphology -> Generate now offers a Formation profile selector: Shared settings (default), a concrete morpheme type, or Random type before generation. Random chooses the four existing random types equally, independently of meaning eligibility. Meaning eligibility is resolved in the subsequent pairing preview; missing meanings remain drafts.

The Type formation profiles disclosure stores optional syllable-count weights for Root, Prefix, Suffix, Particle and Other. Without an override each type inherits shared generator settings. Custom weights are proportional probabilities, 0–100 for lengths 1–10; 80 and 20 mean 80% and 20%. Zero excludes a length. This is intentionally distinct from the shared generator's existing 0–10 pool admission rules, which are unchanged.

Profiles only affect new generation and bank-editor form suggestions. Existing forms are never regenerated or rewritten. All types use the existing sound engine, inventory, positional syllable patterns, sound frequencies, phonological constraints, Unicode handling and exclusions. Uniqueness spans the whole typed batch. Invalid/unfillable profiles give errors rather than silently relaxing constraints.

Additive optional language field: formationProfiles = {version:1,mode,profiles:{type:{weights:[10 integers]}}}. Storage keys and export schema versions are unchanged; no migration runs. Existing language objects without this field use Shared mode. New result metadata formationType stores only concrete types. Snapshot config.formationGeneration freezes the mode and profiles for saved batch replay using registered wrapper version 5.0.0-formation-1. Original morphology.js and archived engines are unchanged and original shared-generation behavior is regression-tested.

Pairing defaults to Use generated types for typed batches, shows the actual types, and keeps bound affixes bank-only. Choosing another pairing type explicitly does not regenerate sounds/length. Single generated Lexicon actions also enter this preview for typed forms.

Validation: npm run build and all 24 regression scripts. New checks cover shared output compatibility, weighted distribution across 2,000 samples, inherited/custom lengths, exact replay after subsequent settings edits, cross-type uniqueness, exclusion/constraint enforcement, profile/batch JSON round trips, invalid import atomicity, concrete type retention and bank-only affixes.

Isolated Chrome QA: saved Prefix weights 80/20/0..., selected Prefix mode, reloaded, generated six typed forms, saved batch, paired six to bank with no Lexicon entries, reloaded and verified exact replay. Confirmed saved percentages remain 80/20. Attempted all-zero profile save, confirmed error and previous 80/20 settings after reload. No real browser language data was touched.

Not repeated: full five-width responsive matrix, complete keyboard suite, screen readers, Safari/Firefox, interactive file import/export. Word-class profiles, configurable type frequencies, and per-type sound/pattern overrides are later stages and are not implemented here. No dependency changes.
