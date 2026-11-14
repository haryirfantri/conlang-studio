# Source and build ownership

## Editable inputs

- `src/classic/*.js`: classic engines, domain modules and legacy screen renderers.
- `src/classic/studio.css`: base classic stylesheet.
- `frontend/overview.tsx` and `frontend/lexicon.tsx`: focused React screens.
- `frontend/phonology/`: all Phonology editors, typed drafts and command contracts.
- `src/classic/phonology-commands.js`: pure domain command preparation and immutable
  legacy-configuration projection; StudioBridge delegates persistence to the
  canonical workspace transaction API. See `docs/PHONOLOGY-MIGRATION.md`.
- `frontend/navigation.tsx`, `search-dialog.tsx`, `sections.ts`: shared navigation
  and search. Section metadata has one owner.
- `frontend/workspace-backup-button.tsx`: shared backup control. It delegates to
  StudioBridge; it never writes storage itself.
- `frontend/main.tsx`: app shell, bridge subscription, legacy content island and
  error boundary. Syntax remains in its existing focused components.
- `frontend/tokens.css`: shared product tokens; `frontend/studio.css`: layouts.
- `frontend/phonology-workspace.css`: contextual sound-system editor layout;
  `frontend/syntax.css`: bounded Syntax component styles.
- `ui/`: HTML shell, classic bridge and atelier control source.
- `syntax/`, `styles/`, `dist/data-format.md`: existing owned build inputs.

## Distribution outputs and retained assets

Classic modules are copied byte-for-byte into `dist/` by `build:classic` before
the full build or regression suite. Edit their source, not the distribution
mirror. Their original script order in `ui/shell.html` remains unchanged.
`build:docs` refreshes the embedded downloadable documentation in the distributed
language-tools module. Bundling consumes distributed modules after that step.

The full build regenerates `application.js`, `index.html`, `syntax-core.js`,
`atelier-controls.js`, Tailwind output and `dist/modern/`. Distribution files
remain committed so the dependency-free static server and export workflows work.
This is deliberate duplication for deployment, not two independent source owners.

Do not delete `dist/`: it still retains frozen historical engines, fonts, license
notices, documentation and Cloudflare header rules. Historical migration reports
describe the old source layout; use this document for current ownership.

## Commands

From the repository root:

```sh
npm ci
npm run typecheck
npm run build
npm test
npm run check:static
npm start
```

`npm test` prepares classic mirrors automatically. React/source changes still
require the full build before browser checks. `npm run build:classic` alone does
not rebuild the application bundle or React. Run the complete build before
committing so generated deployment assets match their source.

Storage ownership, versioned workspace formats, recovery and the frozen engine
contracts are unchanged. Never introduce a second writer during UI migration.
Remaining legacy screens should move one workflow at a time, with guard, recovery,
keyboard, URL and Unicode regression checks; do not rewrite all screens at once.

## Validation of this extraction

Type checking, the complete build, all 36 regression suites and static-server
checks passed. Browser checks covered all ten section landing states at three
widths (30 scans), with no automated WCAG violations, uncaught JavaScript errors
or page-wide overflow in those states. Add/save/reload, IPA text, command search,
mobile navigation, starter-guide links and JSON backup download passed.

The classic application bundle, index HTML, frozen engines and distributed base
stylesheet remained byte-identical to the prior commit. React output changed
because of component extraction and shared backup controls. Existing user storage
and backup formats are unchanged; IndexedDB remains a measured migration proposal.
