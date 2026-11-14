# Workspace measurements and storage decision

Recorded 14 November 2026 using synthetic data. Raw results are in `benchmarks/`.
These are machine-specific measurements, not product capacity guarantees.

## CPU benchmark

Run `npm run benchmark` from the repository root using Node 24. An optional
output argument writes JSON: `npm run benchmark -- /tmp/workspace-results.json`.
It does not access personal data or browser storage. Seven samples per size
measure real WorkspaceCore serialization/integrity verification and the React
Lexicon search-index function. Each entry includes an IPA string and repeated
notes; actual language complexity and saved relationships affect costs.

| Synthetic words | JSON size (bytes) | Pack + serialize median | Parse + verify median | Search index median |
|---|---:|---:|---:|---:|
| 1,000 | 233,833 | 4.18 ms | 3.85 ms | 1.00 ms |
| 10,000 | 2,366,833 | 37.38 ms | 39.11 ms | 6.60 ms |
| 50,000 | 11,966,833 | 194.20 ms | 191.51 ms | 38.94 ms |

This does not measure full DOM rendering, network startup or the bridge's complete
language inspection. Do not interpret it as a Core Web Vitals benchmark.

## Browser persistence benchmark

Optional tooling is kept outside application dependencies. Start `npm start` in
one terminal. In a separate terminal, with Chromium installed, run:

```sh
npm install --prefix /tmp/conlang-benchmark-tools playwright@1.65.1
PLAYWRIGHT_MODULE=/tmp/conlang-benchmark-tools/node_modules/playwright \
  node scripts/benchmark-storage-browser.cjs /tmp/browser-storage-results.json
```

The supplied runner uses `/usr/bin/chromium` in this cloud environment. It opens
a fresh, isolated browser context and exercises storage there; it never attaches
to your existing browser profile. Its default target is the local static server.
No benchmark data should be committed from a real workspace.

Fresh Chromium 156 context, five save/load attempts per size, using the actual
WorkspaceCore.write/load implementation with its recovery snapshot. Synthetic
keys were deleted afterward. No real user workspace was accessed.

- 1,000 words: five successful writes; median 18.0 ms, maximum 26.0 ms.
- 10,000 words: five successful writes; median 80.2 ms, maximum 303.6 ms.
- 50,000 words: first write failed with QuotaExceededError.

The browser measurements include serialization, integrity work, synchronous
storage and verification. Quota depends on browser, entry size and other origin
data; 50,000 is not a universal boundary. Recovery/quarantine/checkpoints consume
additional space. Raw sample arrays and browser version are retained.

## Changes justified now

Selected-word membership in the React Lexicon now uses a memoized Set rather
than scanning every word for every selected ID. This removes a quadratic path
when many entries are selected; selection semantics and ordering are preserved.
No speedup factor is claimed without a full UI benchmark.

## IndexedDB decision

IndexedDB is justified for a future large-workspace storage migration: both
synchronous work and localStorage quota are measured concerns. This refactor does
not migrate existing data. Moving JSON into IndexedDB alone would still leave
serialization costs and would make synchronous save assumptions unsafe.

A migration must first provide:

1. A single asynchronous storage owner, explicit pending/failed/saved states and
   transaction completion checks before reporting success.
2. A versioned migration that keeps the existing localStorage copy intact until
   IndexedDB data is read back and verified. Preserve JSON export compatibility.
3. Recovery and quarantine parity, import/restore atomicity, quota/blocked-browser
   handling, and a recovery path if an upgraded client cannot initialize.
4. A cross-tab revision/conflict policy and safe page-exit/navigation behavior.
5. Tests for migration interruption, repeated startup, corruption, failed writes,
   stale tabs and restoration from pre-migration exports.

Until that work is validated, preserve the current writer and recovery behavior.
IndexedDB capacity still varies and is not a substitute for external backups.
