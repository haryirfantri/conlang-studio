# Distributed generation settings — experimental revision

This revision is developed on `feature/distributed-generation-settings`. It is
for the Cloudflare branch preview; do not merge into `main` without approval.

## Where to edit

| Setting | Location |
|---|---|
| Syllable availability | Phonology → Syllable patterns |
| Positional syllable frequencies | Same subsection, below availability |
| Onset/nucleus/coda size | Phonology → Inventory charts → relevant role → Formation & frequencies |
| Individual sounds and clusters | Same role and category; also available below Advanced inventory |
| Tone frequencies | Phonology → Inventory charts → Tone |
| Syllables per morpheme | Morphology → Configure → Generation overview |
| Assignment frequencies | Remain in Morphology; these classify existing forms |

Use the position selector to edit monosyllabic, initial, middle or final settings.
Role editors also select the applicable syllable pattern. Category selection in
the inventory determines which sound/cluster frequency table is shown. Patterns
that do not include a role cannot expose that role's editor.

## Behavior preserved

This is a relocation of editors, not a new probability model. Frequencies remain
whole numbers from 0 to 10 with the existing admission semantics: zero excludes,
ten always admits to a draw. They are not final output percentages. The mockup's
illustrative relative-weight labels were not used to change generator behavior.

Edits remain language defaults in the existing `language.lab.rules` structure.
There are no new overrides, schema migrations, storage writers or backend calls.
The generator, frozen engines, formation profile algorithm, existing saved
results and replay contracts are unchanged. Saving updates future generation
and clears only the transient generated-results view.

## Save and navigation safety

Each local frequency form saves explicitly, validates the existing configuration,
and persists through the canonical workspace commit path. Invalid and stale
edits show a focusable error. Saving is protected against duplicate submissions.
Changing position, role or page respects the existing unsaved-edit guard.

Inventory and syllable availability saves refuse to redraw over an unsaved
frequency draft. Save or reset that draft first. Frequency saves do not redraw
and discard an independently staged inventory draft. Frequency reset affects
only its own form. An inventory reset uses the leave-editor confirmation when
there are unsaved changes. Generator diagnostic links now open the matching
Phonology editor; morpheme-length diagnostics still open Morphology.

## Verification

The new regression suite checks role/pattern table boundaries, configuration
immutability during rendering, unchanged seeded generation, targeted persistence,
range validation and rejection of stale settings. Browser checks cover local
onset and syllable saves, position independence, reset, canceled navigation,
inventory-draft protection, overview links, coda diagnostic routing and reload.
All 37 regression suites, type checking, build and static-server checks passed.
Thirty main-section landing scans at desktop/tablet/phone widths and twelve
focused scans of the new role/pattern/overview states at desktop/phone widths
reported no automated WCAG violations, page-wide overflow or uncaught errors.
These are sampled automated checks, not exhaustive accessibility certification.

The preview has an explicit experimental label. Test with a copied JSON backup
on the preview hostname; production browser storage stays separate. Existing
saved settings need no migration. Physical-device/screen-reader certification
and full security isolation are not claimed by these UI checks.
