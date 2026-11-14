# Distributed generation settings — experimental revision

Branch: `feature/distributed-generation-settings`.
Base: `8612f8c`. The branch now implements the distributed formation/frequency
editors described in [revision notes](DISTRIBUTED-GENERATION-SETTINGS.md), retaining
the current workspace schema and generator behavior.

## Cloudflare built-in branch previews

The owner confirmed the production branch is `main`. Dashboard screenshots show:

- Production build command: `npm run build`
- Production deploy command: `npx wrangler deploy`
- Preview branch builds: enabled
- Preview build command: `npm run build`
- Preview command: `npx wrangler preview`

Wrangler 4.162.0 CLI help confirms `preview` creates a Preview deployment of the
current Worker and defaults the preview name to the current Git branch. The
existing `wrangler.jsonc` remains the configuration; no separate production
Worker, custom domain, or D1 binding is needed. Do not change the preview command
to `wrangler deploy`, merge this branch into main, or deploy production during
review. Preview functionality is currently marked open beta by Wrangler.

Wrangler requires a top-level `"previews": {}` block to enable this command.
This feature branch includes it; assets and compatibility settings remain at
the top level. The main branch is not changed by this configuration update.

The earlier standalone-Worker preview configuration was removed before the
branch's first push because built-in preview settings were confirmed available.

## Review procedure

1. Push the feature branch and inspect its Cloudflare preview build log.
2. Open the preview URL returned by Cloudflare; do not assume its hostname.
3. Keep the pull request into `main` as a draft while implementing/reviewing.
4. Verify the production URL still serves the approved main-branch version.
5. Merge only after approval; merging main triggers production deployment.

Successful Git push is not proof of successful Cloudflare build or preview.
Account access is required to view dashboard-only logs and settings.

## Local validation

```sh
npm run typecheck
npm run build
npm test
npm run check:static
```

## Workspace data

Different hostnames have separate browser storage. Export a production JSON
backup and import a copy into the preview for testing. Keep backups outside Git.
Do not copy experimental data back into production before checking schema and
restore compatibility. Treat preview URLs as shareable unless access controls
have been separately verified.
