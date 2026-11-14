# Conlang Studio

Repository-ready export of **published Version 52** (Syntax stages A–F), based on
source commit `2c3d2fcf6836ac7a73ae90f18e0cb31c8bcbf310`.

The existing design, ten workspace sections, routes, React components, classic
engines, styles, local phonetic font, icons, reference catalogs and third-party
notices are included. This is a self-contained static browser application. No
ChatGPT account, Sites SDK, API key, database service or application backend is
required to run its core features.

## Local setup

Install **Node.js 24.x** and npm. `.nvmrc`, `.node-version`, `package.json` and the
committed `package-lock.json` specify the environment and dependencies.

```sh
npm ci
npm run typecheck
npm run build
npm test
npm start
```

Open **http://localhost:4173/**. Stop with Ctrl+C. The included static server has
no dependencies beyond Node. `dist/` is already populated, so `npm start` also
works before installing development dependencies or rebuilding.

Optional configuration:

```sh
cp .env.example .env
```

The start script loads `.env` if present. `PORT` defaults to `4173` and `HOST` to
`127.0.0.1`. There are **no required secrets**. Never put secrets in browser
JavaScript or commit `.env`.

`npm run dev` builds once and then starts the same server. It does not provide
hot reload: after editing, run `npm run build` and reload the browser. Use another
terminal for builds while the server is running. The Vite configuration builds
the React layer as an IIFE library; running bare `vite` is not the full app.

## GitHub and Codex Cloud

Create an empty repository in your own GitHub account, unzip this project, and
run these commands from the `conlang-studio` directory:

```sh
git init -b main
git add .
git commit -m "Import Conlang Studio Version 52"
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

The ZIP deliberately has no original `.git` history or remote credentials.
Choose your repository's visibility yourself; repository visibility is separate
from access control on a deployed website.

Use the repository as the source for your Codex Cloud environment. Setup command:

```sh
npm ci
```

Validation commands:

```sh
npm run typecheck
npm run build
npm test
```

For a forwarded development port, set `HOST=0.0.0.0` in the cloud environment or
in an uncommitted `.env`, then run `npm start`. Forward port `4173` (or your chosen
`PORT`). Environment values override `.env`. Use HTTPS on a remote domain;
localhost is also a secure browser context for the app's Web Crypto features.

`AGENTS.md` describes the state ownership and source/build layout for coding
agents. Workspaces created in the app live in the browser, **not** in this
repository or the Codex filesystem.

## Source map and build behavior

| Path | Purpose |
|---|---|
| `frontend/` | React/TypeScript shell, Lexicon and Syntax components, shared styles |
| `ui/shell.html` | Original document and ordered classic-script entry list |
| `ui/legacy-bridge.js` | Single bridge to the existing application state and transactions |
| `ui/atelier-controls.js` | Source for the compiled interaction helper |
| `syntax/` | Syntax V1 schema, validation, checks, feature lookup and test harness |
| `src/classic/` | Editable classic JavaScript and base stylesheet; copied to dist during builds |
| `dist/*.js` | Generated distribution mirrors and bundles; edit src/classic or the owning build input |
| `dist/engines/` | Frozen historical generation engines required for exact replay |
| `dist/fonts/` | Phonetic font and its license |
| `styles/` | Tailwind CSS input files |
| `dist/modern/` | Generated React bundle and styles |
| `dist/index.html` | Generated production entry point |
| `dist/data-format.md` | Data contract; build also embeds its downloadable copy |
| `tests/` | Regression suites and explicitly synthetic fixtures |
| `scripts/` | Build, static server, export and evidence-gate utilities |
| `docs/` and `qa/` | Historical engineering notes and synthetic QA evidence |

**Do not delete or gitignore the whole `dist/` directory.** It retains frozen engines,
fonts, notices and generated distribution files. Edit classic modules in
`src/classic/`; `npm run build:classic` refreshes their distribution mirrors.
The full build regenerates bundles/styles and `dist/modern`. UI shell changes
belong in `ui/shell.html`. The script order is meaningful. See
[architecture](docs/ARCHITECTURE.md) and [benchmark results](docs/PERFORMANCE.md).

The export preserves the published app bytes. Some UI badges and historical
notes still say “preview” or “unpublished”; these are inherited source text, not
a deployment status check. Old README history is retained in
`docs/LEGACY-README.md`. Historical browser evidence applies only to the build
fingerprint it records; rerun affected UI checks after changing the app.

## Hosting outside Sites

Build with `npm ci && npm run build`, then serve **the `dist/` directory** from any
static host. The supplied `npm start` is a small static server, not an application
API, authentication gateway or managed production hosting service.

Navigation uses `#studio?...` URL fragments. The root document and relative
assets must be served together; fragment routes do not require server-side SPA
rewrite rules. Keep asset and font paths intact. There is no automatic GitHub
Pages, cloud-hosting or old-Sites deployment workflow in this export.

Read [MIGRATION.md](MIGRATION.md) for the hosting dependency audit, access-control
replacement and personal language-data transfer steps. Read
[EXPORT-REPORT.md](EXPORT-REPORT.md) for verification and exclusions.

## Data and privacy

Languages, words, examples and research work are stored locally in the browser.
Export JSON in the old site **before switching domains or browser profiles**.
Import that JSON in the new app. Downloaded data backups must stay outside Git.
No personal workspace, browser profile, Sites credentials, account permissions
or environment secrets are bundled in this repository export.

The small fixtures in `tests/fixtures/syntax/` are handcrafted disposable test
languages, not recovered user workspaces. Core concept/reference catalogs are
application resources and remain included. Local storage and checkpoints do not
provide cross-device sync, account separation or external backups.

## Scripts

- `npm start` / `npm run preview`: serve existing `dist/` using Node.
- `npm run dev`: build once, then serve; manually rebuild/reload after edits.
- `npm run build`: build all required classic/React/CSS outputs.
- `npm run typecheck`: check frontend TypeScript.
- `npm test`: run 36 Node regression suites.
- `npm run check:syntax-release`: validate historical Syntax acceptance evidence
  against the exact current assets; update evidence after app changes.
- `npm run check:release -- qa/v46-browser.json`: original historical migration
  evidence gate; expected to reject fingerprints from other builds.
- `node scripts/export-standalone.mjs 52 /absolute/path/preview.html`: generate
  a portable HTML preview with a separate, version-specific storage namespace.

Third-party license notices are included with their assets. No new license for
the project as a whole has been assigned by this export.

The optional historical `tests/browser-semantic-regressions.mjs` helper expects
ChatGPT's CUA Tab API. It is not an automatic Playwright CLI suite. It is retained
as scenario source and can be adapted for another browser harness; `npm test`
and the application have no dependency on that API. Run `npm run check:static`
to exercise the portable server's asset delivery and path restrictions.
