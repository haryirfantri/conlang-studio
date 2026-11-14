# Distributed generation settings — experimental revision

Branch: `feature/distributed-generation-settings`.
Base: `8612f8c`. The interface mockup is a proposal; this setup does not implement
the new formation/frequency editors or change workspace schemas.

## Deployment separation

Production uses `main`, `wrangler.jsonc`, Worker `conlang-studio`, and the existing
custom domain. The experiment uses `wrangler.preview.jsonc` and a different Worker
name, `conlang-studio-preview`. It declares no custom-domain route or database.

Before pushing an experimental branch, check that the existing production
Worker's Git build configuration is restricted to `main`, with non-production
branch builds disabled. Its existing `npx wrangler deploy` command otherwise
still targets the production configuration if it runs on another branch.

For an independently connected preview Worker, select only this feature branch:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy --config wrangler.preview.jsonc`
- Node version: `24`

Do not connect the preview Worker to the production custom domain. Cloudflare
account access is required to create/deploy it. This file does not prove the
dashboard has been configured, the Worker exists, or a preview is live.

## Local validation and manual deployment

```sh
npm run typecheck
npm run build
npm test
npm run check:static
npx wrangler deploy --config wrangler.preview.jsonc --dry-run
```

After validation, an authorized deployment can use the same Wrangler command
without `--dry-run`. Use the URL returned by Cloudflare rather than assuming a
hostname is already active. A workers.dev preview is public unless access
controls are configured separately.

## Workspace data and review

Each hostname has separate browser storage. Production languages do not
automatically appear in the preview. Export a JSON backup from production and
import a copy in the preview; keep the original backup outside Git. Experimental
data should not be copied back into production until schema compatibility and
restore behavior are verified.

Use a draft pull request into `main` for review once branch-push safety is
confirmed. Do not merge or deploy production until the revision is approved.
