# Phonology React migration

Implemented on `feature/distributed-generation-settings`. The notebook design
and existing workspace formats remain in use. Production stays on `main`.

## Ownership

All Phonology editing now lives under `frontend/phonology/`:

- `panel.tsx`: view/area/category navigation and archived sound-setting review.
- `inventory-editor.tsx`: IPA charts, custom sequences, advanced transcription and
  segmentation editing, and syllable-pattern availability.
- `generation-editor.tsx`: scoped formation/frequency drafts, filtering and review.
- `rule-editors.tsx`: phoneme units, sound classes and ordered context rules.
- `use-sound-draft.ts`: local drafts, save/discard state, navigation/page-exit guards,
  duplicate submission protection, error focus and successful-save focus recovery.
- `model.ts`: typed command, configuration, reference and navigation contracts.

Shared actions use ActionButton; form controls use the shared tokens and form
styles. The old Phonology HTML renderers and global editor handlers were removed
from `sounds.js`, `ipa-inventory.js`, `lab.js`, and `language-tools.js`. Obsolete
ordered-editor dispatch entries and dedicated unused styles were removed too.
Inventory metadata and small navigation compatibility shims remain for classic
Morphology diagnostics. The retained `?legacy=1` interface links to the current
Phonology editor; it does not maintain another Phonology renderer.

## Commands and persistence

`src/classic/phonology-commands.js` provides pure, independently tested command
preparation. It contains no DOM operations or storage calls. Commands validate
context scope, entries, phoneme references, classes and rules using the existing
Morphology and LinguisticsCore engines. It returns a proposed configuration and
any required removal-checkpoint label without mutating the source language.

StudioBridge exposes typed navigation and save commands. A save checks language
identity and the original language fingerprint, prepares the command, requests
removal confirmation/checkpoint when applicable, rechecks the fingerprint after
checkpoint completion, then delegates to the existing updateLanguage transaction.
That path retains Orthography validation and canonical WorkspaceCore concurrency,
quota and recovery safeguards. In-flight saves block navigation and repeated saves.
Failed writes retain the React draft and its old baseline; success updates the
baseline only after persistence completes. Discard rebases to current saved data.

Older configurations can omit explicit phoneme records. An immutable read
projection supplies those records for the editor, using LinguisticsCore.ensure
on a copy. Opening an editor never performs a workspace write. The ownership
fingerprint always describes canonical saved data, not the presentation projection.

There is no second workspace store or new persistence format. Existing frequency
admission semantics, replay engines, formation profiles and saved batches are
unchanged. Inventory removal and units/classes removal retain named recovery
checkpoints. Archive review retains the archived settings and active inventory.

## Verification

Run the required Node checks:

```sh
npm run typecheck
npm run build
npm test
npm run check:static
```

The Node suites include pure command coverage and bridge regression scenarios for
ownership, stale edits, failed-write isolation, canceled removals, checkpoints,
in-flight navigation and duplicate saves. Existing domain/replay suites remain.

A committed browser runner uses a fresh isolated context and synthetic local data:

```sh
# With npm start running locally and Playwright/Chromium available:
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright \
  node tests/browser-phonology-migration.mjs
```

`BASE_URL` defaults to `http://127.0.0.1:4173`; `CHROMIUM_PATH` defaults to
`/usr/bin/chromium`. Install browser tooling outside production dependencies when
needed. The runner never attaches to a user's browser profile.

Browser scenarios cover unit/class creation, context validation/order, history
and page-exit guards, stale-language rejection, simulated quota failure and retry,
referenced-class protection, removal confirmation/checkpoint, Unicode reload,
mobile rules and guarded archived-setting review. Additional browser checks cover inventory, cluster/category
routing, frequency scope/filter/review/save/discard, pattern/tone editors and
workspace navigation. Automated accessibility and layout samples supplement
visual inspection; they are not full screen-reader or physical-device certification.

All 39 Node suites, type checking, build and static-server checks passed. Both
browser workflow runs passed. Thirty-seven automated WCAG/layout samples across
desktop, tablet and phone widths reported no violations, page-wide overflow or
uncaught errors. Desktop and phone screenshots were also visually inspected.
