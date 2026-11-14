# Distributed generation settings — experimental revision

This revision is developed on `feature/distributed-generation-settings`. It is
for the Cloudflare branch preview; do not merge into `main` without approval.
The current interface is documented in [UI-REDESIGN.md](UI-REDESIGN.md).

## Where to edit

| Setting | Location |
|---|---|
| Syllable availability | Phonology → Sound system → Syllables → Availability |
| Positional syllable frequencies | Same area → Generation settings |
| Onset/nucleus/coda size | Phonology → Sound system → relevant area → Generation settings |
| Individual sounds and clusters | Same area and category → Generation settings |
| Tone frequencies | Phonology → Sound system → Tone → Generation settings |
| Syllables per morpheme | Morphology → Configure → Generation overview |
| Assignment frequencies | Remain in Morphology; these classify existing forms |

## Contextual editing

Choose an area, category, syllable position and applicable syllable pattern. Size
and realization preferences are shown together. Tone and syllable patterns omit
irrelevant size controls. A sound filter, unsaved-change count and expandable
before/after summary support editing. There is no required wizard sequence.

Saving is explicit and persists through the canonical workspace transaction path.
Discard restores the latest saved baseline. Mode, area, category and context
changes respect unsaved drafts. Invalid or stale saves show a focusable error.
Native invalid fields hidden by the filter are revealed before validation focuses
them. Empty-role guidance leads to pattern availability. Diagnostic links open
local Phonology editors; length diagnostics still open Morphology.

## Behavior preserved

Frequencies remain integers from 0 to 10 with the existing admission semantics:
zero excludes, ten always admits to a draw. They are not final output percentages
or a new relative-weight model. Settings remain in `language.lab.rules` with no
schema migration, backend or independent storage writer. The generator, frozen
engines, formation profile algorithm, saved results and seeded replay contracts
are unchanged. Saving affects future generation and clears only transient results.

The regression suite verifies role/pattern boundaries, configuration immutability,
unchanged seeded generation, targeted persistence, range validation and rejection
of stale settings. See the UI redesign document for browser verification scope.

Test with a copied JSON backup on the preview hostname. Production browser storage
remains separate; existing settings need no migration.
