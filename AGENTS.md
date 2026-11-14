# Conlang Studio development

For UI/UX tasks, read `.agents/skills/ui-ux-pro-max/SKILL.md` and use its local
search tools where helpful. Treat recommendations as guidance; preserve this
project's storage contracts, IPA font coverage, accessibility and script order.
Installation provenance and maintenance notes are in `docs/UI-UX-SKILL.md`.

Use Node 24 and npm with the committed package-lock.json. Install with `npm ci`.
Validate changes with `npm run typecheck`, `npm run build`, and `npm test`.
Start the static build with `npm start`; use HOST=0.0.0.0 for forwarded cloud ports.

Preserve the existing browser-local workspace and its versioned schemas. Use
WorkspaceCore's atomic transaction and recovery paths; do not add independent
storage writers. Never commit personal workspace exports, browser profiles,
credentials or .env files. Synthetic fixtures under tests/fixtures are intentional.

React UI lives in frontend/. Shell/bridge sources live in ui/. Most classic
JavaScript modules are editable source files under dist/. Do not delete dist/
or treat it entirely as disposable output. Build scripts replace only selected
bundles, stylesheets and the modern subdirectory. Keep classic script ordering.

Do not infer grammaticality, semantic roles, or morphology beyond documented
bounded contracts. Preserve legacy Grammar notes, language order, shared examples,
and cross-language ID integrity. Keep destructive actions recoverable.

This GitHub export is independent of Sites. No Sites deployment credentials or
hosting project binding is included. Changing this repository must not update the
old live site unless explicitly requested.
