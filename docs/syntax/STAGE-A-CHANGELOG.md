# Stage A change and gate record

Baseline: saved Version 47, `eca7b60bb0963f7e29051c6688ce5284f3a29579`.

## Added

- `syntax/contract.cjs`: pure Syntax V1 validation, limits, empty in-memory factory and shared-example source signature. Not loaded by the app.
- `syntax/model.ts`, `syntax/tsconfig.json`: separately type-checked review types.
- `syntax/make-fixtures.cjs`, `syntax/test-harness.cjs`: deterministic offline fixtures and an isolated executor of the actual v47 import/upgrade functions.
- `tests/syntax-stage-a.cjs`, `tests/fixtures/syntax/`: positive/negative schema, preservation and recovery scenarios; includes the explicit known merge/remapping gap.
- `scripts/build-syntax-review.mjs`: builds the read-only design study, without persistence or application navigation wiring.
- `docs/syntax/`: baseline fingerprint, frozen schema review, risk/reference map, browser evidence, test results and synthetic browser-verified backup.
- `dist/syntax-stage-a-review.html`: independent read-only review page. No app entrypoint links to it.

## Verified

Production build, app TypeScript, contract TypeScript and all 31 regression suites pass. The Stage-A suite includes 28 negative fixture cases and a 500-pattern validation benchmark. Browser export→edit→restore→reload→export reproduces the prior workspace exactly; named recovery checkpoints are visible. Six design-study views pass 30 module/width cases. All 77 original v47 application assets match the baseline SHA-256 manifest.

## Gate status

- Stage A recovery path: verified with synthetic data.
- Stage A architecture inventory, schema, reference map, fixtures, wireframe, risk register: prepared.
- Schema-review signoff: **pending user review**.
- Stage B runtime integration and CRUD: **not started**; no mutable Syntax data introduced.
- Stages C–F: not started; not represented as implemented.
- Existing app migration source, storage keys, notes, order, examples and engine: unchanged.
- Publication: none. The saved app baseline remains Version 47; this is a development-source review checkpoint, not a new functioning Syntax release.

No runtime behavior change or new application version is claimed. The known current import/deletion gaps must be resolved as their stages are enabled, before Syntax data can be written through the app.
