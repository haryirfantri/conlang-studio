# Usability improvements — 14 November 2026

This corrective release retains browser-local workspaces and the existing visual
identity. It does not add accounts, D1, cloud sync or storage writers.

## Changes

- Darker shared secondary text and readable release metadata address measured
  contrast failures in the shell, Syntax navigation and Lexicon review control.
- Release text describes the local workspace instead of saying Unpublished.
  Storage copy no longer implies an existing sign-in system.
- An Overview storage banner provides backup download before the first editing
  action, including on phones. An optional, collapsed starter guide explains
  language naming, entry points, notes and transfer without prescribing grammar.
- Pagination jump controls and section controls have larger minimum targets.
- The public page description describes the general-purpose language workbench.
- Cloudflare static-asset header rules add nosniff, a strict-origin referrer
  policy and same-origin framing. Deployment must be checked to verify headers;
  the local Node server does not apply Cloudflare's `_headers` file.

## Validation

Type checking, production build, 36 regression suites and portable-server smoke
checks passed. Local headless Chromium/axe checks covered the landing states of
all ten sections at 1440, 768 and 375 CSS pixels: zero reported WCAG violations,
zero page-wide overflow and zero uncaught JavaScript errors in that scan.
Overview, Syntax, Lexicon and Settings also had no page-wide overflow at 320×800
and 812×375. These are sampled states, not accessibility certification.

Browser smoke checks verified adding a synthetic IPA word, saving and reloading,
command search, mobile All tools navigation, JSON backup download, collapsed
starter-guide expansion and its settings link. A synthetic word containing an
HTML event-handler string rendered without executing the handler after reload.
This single check is not proof that all import/render paths are injection-safe.
Reduced-motion rendering was sampled; screen-reader and real-device checks remain.

## Remaining investigation

1. Screen-reader traversal, text zoom, unsaved-edit focus restoration, cross-tab
   writes, quota failures, and full export/import recovery drills.
2. Large-language CPU/typing/save benchmarks before changing bundle loading or
   snapshot behavior. Preserve classic ordering and frozen engine replay.
3. Full hostile-import coverage and production header verification. Design CSP
   after inventorying inline scripts/styles; do not impose an untested policy.
4. Review four low dependency advisories in the Flowbite chain separately. The
   suggested npm remediation is a major change; do not force it blindly.
5. Refine deeper specialist workflows based on actual beginner task testing;
   avoid replacing neutral linguistic contracts with mandatory assumptions.

The public custom domain was inaccessible through the audit environment's network
path. Live deployment, field performance and header enforcement are not claimed
as verified by these local checks.
