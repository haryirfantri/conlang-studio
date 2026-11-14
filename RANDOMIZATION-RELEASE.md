# Randomization controls (unpublished)

Baseline: Version 38, commit 540b8bea287fdbf2ee63d2c6c2a3be01379db781.
User approved implementation; no authorization to publish this update.

- Both generated pairing destinations offer Random per form. Each proposed form receives a concrete Root, Prefix, Suffix or Particle type, restricted to types with eligible active concepts when available. Exhausted pools produce concrete-type meaning drafts.
- Prefixes and suffixes remain bank-only. Existing saved records, source identities, match decisions and targets are preserved. Retries remain idempotent.
- Pairing preview shows actual type, gloss and outcome. Randomize again explicitly reruns the plan. Filtering does not regenerate it; Save persists the exact reviewed plan.
- Morpheme editors offer Random as an action that immediately resolves to a concrete draft type. Existing standalone/save-destination flags remain user-controlled.
- Meaning-draft and incoming-meaning editors share a two-step suggestion preview/apply control. Gloss, concept, definition and function change only after Use this suggestion. Notes, additional senses, examples and committed entries remain unchanged.
- Existing word/morpheme form, meaning and class suggestion controls are retained. Form regeneration is consistently labelled Randomize again.

No persistence keys, data schema, phonological algorithms, catalog entries or dependencies changed.

Verification: production build; all 23 regression scripts including new randomization checks for eligibility, mixed types, destinations, atomic failure, repeat safety, draft fallback and explicit draft-only apply.
Isolated Chrome: generated six mixed-type proposals to Bank+Lexicon, filtered outcomes without changes, saved, reloaded and verified all six concrete types and three Lexicon destinations; manual bank Random resolves to a concrete type; exhausted-prefix pool creates meaning drafts with safe no-eligible feedback; incoming meaning suggestion applies and saves only to the proposal while existing First person word remains unchanged.
Not repeated: five-width responsive matrix, complete keyboard suite, screen readers, Firefox/Safari. Browser tests used local disposable data only. Live site remains Version 38.
