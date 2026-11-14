# Sites migration audit — published Version 52

## What was inspected

The published saved version/source provenance, `.openai/hosting.json`, ordered
HTML entry points, Vite and package configuration, React components, classic
application modules, storage/recovery/import code, bundled assets, URL routing,
and source references to network APIs, authentication and environment variables.

The original Sites manifest declares only a static `dist` directory. No Worker
entrypoint, D1 database, R2 bucket binding, runtime secret, scheduler, Site MCP
server or application integration is declared. The confirmed publication reports
`has_mcp=false` and an owner-only access policy. Permission identities and tokens
are excluded from this export.

## Dependencies and replacement needs

| Area | Current implementation | Outside Sites |
|---|---|---|
| UI, features and generation | Local React, classic JavaScript, frozen engines, CSS, SVG icons and font | Included; build/serve without Sites |
| Routing | `#studio?module=…&view=…&language=…` fragments with record IDs | Included; no server routing service needed |
| Application storage | Browser `localStorage` through WorkspaceCore | Included; a new origin/profile starts with its own workspace |
| Recovery checkpoints | Browser IndexedDB through RecoveryVault | Included for the current origin; old origin checkpoints do not move automatically |
| Authentication | Sites platform sign-in and owner-only access enforcement, outside application source | **Not exported.** Use the new host's private access control or implement an authentication gateway if equivalent privacy is required |
| Application authorization | No app-owned users, roles, sessions or account-to-workspace mapping | None to migrate; new authentication alone will not implement account-separated language storage |
| Backend/API | No app backend, remote language database or API calls found in app source | No backend needed for current functionality; add one explicitly for future shared/synced storage |
| Integrations | No app API integrations or MCP server found | No integration keys or replacement endpoints needed |
| Runtime configuration | No required application environment variables | `.env.example` contains optional Node server HOST/PORT only |
| Hosting/TLS/custom URL | Sites handles static delivery, HTTPS, access and publication history | Select a static host; configure HTTPS and access there. The existing Sites URL and deployment history are not portable source files |
| Development source | npm/Vite/esbuild/Tailwind with pinned lockfile | Included with Node setup and start scripts; create your own GitHub repository |

The app uses no remote language API or analytics endpoint in the inspected
source. Concept data, engine versions and the phonetic font are local assets.
Public attribution URLs in catalogs/license notices are references, not runtime
API dependencies. Dependencies are downloaded from npm for a source build;
serving the prebuilt application does not need npm network access.

## Move personal language data separately

1. Open the **existing live site** in the browser/profile containing your work.
2. Use **Workspace & backups → Download workspace backup** (JSON). Keep an
   independent copy outside the repository. This captures all languages, shared
   examples, Syntax records and other versioned workspace data.
3. Start/open the migrated application at its final intended origin. A different
   scheme, hostname or port is a separate browser-storage origin. A preview URL
   and production URL can therefore have separate workspaces.
4. Use **Workspace & backups → Import or restore JSON**. Review the preview.
   **Add as copies** keeps existing work and remaps identifiers. **Replace
   workspace** restores the exported identities and replaces that destination's
   workspace; use it deliberately and retain an external JSON backup.
5. Verify language counts, a few lexical senses, examples, frames, paradigms and
   Syntax links, then download a fresh backup from the new origin.
6. Retain the old site and original backup until you are satisfied. Nothing in
   this export changes, deletes or redirects the old site.

No browser storage was read or exported as part of this source-code handoff.
IndexedDB checkpoint history, quarantine/recovery bytes, temporary selections,
backup-download timestamps and local preferences are not embedded in the ZIP.
A workspace JSON backup transfers supported language data; it does not transfer
all browser-level UI preferences or the old IndexedDB checkpoint history. The
new app creates its own checkpoints during supported operations.

## Authentication boundary

The exported server simply delivers static files. It has no sign-in screen,
session middleware or access policy. The old Sites platform's protection must be
provided by the new hosting arrangement if you want the same owner-only access.
A private GitHub repository controls source access, not access to any independently
hosted website. GitHub/Codex account access also does not sync browser-local
language workspaces. No authentication provider has been silently added.

## Intentional export exclusions

- Original `.git` history/remotes, installed `node_modules`, local caches and
  ephemeral QA preview pages/screenshots.
- `.openai/hosting.json` and any generated Sites hosting metadata. They bind to
  the old site and are unnecessary for the portable build; omitting them prevents
  accidentally targeting the original site from this handoff.
- Captured browser-workspace JSON under `docs/syntax/`, including the copy
  verification snapshot. Handcrafted `tests/fixtures/` remain because tests need
  them and they contain only synthetic, declared disposable languages.
- Platform sign-in internals, permission/account identities, publication history,
  managed TLS/routing service, credentials, cookies and private language data.

There are no known missing application source modules, component/style files,
font/icon assets or core application features. The unavailable platform-level
access service is the material hosting functionality requiring replacement.
