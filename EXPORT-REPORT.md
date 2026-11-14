# Source export verification — Version 52

Export baseline: published Version 52, source commit
`2c3d2fcf6836ac7a73ae90f18e0cb31c8bcbf310`.
The published version and successful deployment provenance were inspected before
export. The original checkout remained clean and the live site was not changed,
redeployed, redirected or deleted.

## Contents and preservation

The baseline has 197 tracked files. All application source, React components,
classic source modules, build inputs, routing, styles, engine archives, reference
catalogs, local font, bundled SVG icons and license notices are preserved.

All **79 tracked runtime files under `dist/` are byte-for-byte identical** to the
published source commit after an independent build from this exported project.
There were **zero missing or changed runtime files**. HTML entry/shell references
and local CSS URLs were checked: **zero broken asset references**.

Exact runtime fingerprint:
`a886d63d30e8378c009edd5743de06a9d2914d743d3cbeb11ea7b0228196d386`.
This matches the published Syntax Stage F QA evidence.

## Portable additions and metadata changes

- `package.json`: project version/description, Node 24 engine and start, preview,
  dev and static-server check scripts. Dependency versions are unchanged.
- `package-lock.json`: retained pinned dependency graph; root version/engine
  metadata aligned with package.json.
- `scripts/serve.mjs`: dependency-free server restricted to `dist/`, correct MIME
  types and GET/HEAD delivery. It supplies no backend or authentication.
- `scripts/smoke-static.mjs`: exercises that server with actual HTTP requests.
- `.nvmrc`, `.node-version`, `.env.example`, expanded `.gitignore`, `AGENTS.md`,
  new README and migration documentation. No secret values are required.
- Original README retained in `docs/LEGACY-README.md`; all app bytes remain intact,
  including historical preview wording in the shipped UI.

## Validation run on the exported project

| Check | Result |
|---|---|
| Clean dependency install (`npm ci --no-audit --no-fund`) | PASS; 88 packages installed |
| TypeScript (`npm run typecheck`) | PASS |
| Complete production build (`npm run build`) | PASS |
| Existing Node regression suites (`npm test`) | PASS; all 36 |
| Syntax build/evidence fingerprint gate | PASS |
| Portable HTTP server smoke check | PASS; HTML/JS/CSS/font/engine bytes and MIME, HEAD, rejected methods, outside-root/private/missing paths |
| Runtime comparison against published source | PASS; 79/79 identical |
| HTML/CSS local asset-reference check | PASS; no missing assets |
| Credential-pattern scan plus file inventory review | No credential findings; no environment secrets, browser storage or live language workspace included |

The first offline-only install attempt lacked cached npm packages; the normal
clean install succeeded. An initial smoke-run URL matcher expected `localhost`
while the server correctly announced `127.0.0.1`; the test matcher was corrected
and the final smoke check passes. These are export verification notes, not
missing application functionality.

This export was not subjected to a new browser UI audit: runtime files are
unchanged, the saved published browser evidence matches, and the new server was
checked through real HTTP requests. The 36 suites are Node regression suites,
not a claim of 36 browser scenarios or new accessibility certification.

## Excluded baseline files

These six files were intentionally excluded, not accidentally missing:

1. `.openai/hosting.json` — binding to the original Sites project.
2. `docs/syntax/STAGE-B-BROWSER-TEST-BACKUP.json`
3. `docs/syntax/STAGE-C-BROWSER-TEST-BACKUP.json`
4. `docs/syntax/STAGE-D-BROWSER-TEST-BACKUP.json`
5. `docs/syntax/V47-BROWSER-VERIFIED-TEST-BACKUP.json`
6. `docs/syntax/STAGE-D-COPY-VERIFICATION.json`

Items 2–6 are captured browser-workspace snapshots, unnecessary for building or
running the app. Handcrafted, explicitly synthetic test fixtures are retained so
the regression suite remains complete. `node_modules`, `.git`, transient QA
pages, local profiles and caches are also excluded from the ZIP. No real user
workspace was read for this export.

## Functionality that cannot be exported as app source

Sites-managed authentication, owner-only access enforcement, hosting/TLS,
platform deployment history and platform account configuration do not reside in
the application repository. Equivalent access control must be configured at the
new host if desired. No backend, API integration or cloud language database was
found that requires a separate service export. Browser-local language data and
old IndexedDB checkpoints are separate from source; transfer supported language
data using the app's JSON backup/import flow, as described in MIGRATION.md.

Historical browser-scenario code using CUA is included as development reference;
that optional testing interface is not supplied by this repository. No core app
features require it. No application source, designs or known runtime assets are
missing.

`EXPORT-MANIFEST.json` lists SHA-256 checksums of every payload file except the
manifest itself. Dependency installation output and personal data are not part
of that manifest or ZIP.
