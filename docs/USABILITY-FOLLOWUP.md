# Usability follow-up — 14 November 2026

Used the environment-installed UI UX Pro Max guidance for hierarchy, progressive
disclosure, readable headings and mobile interaction. Consulted Modern Web
Guidance's responsive-design guide for bounded, zoom-friendly returning headings.

## Changes

- Overview detects existing words, bank records, nonempty Grammar notes or
  structured Syntax records without storing a separate onboarding preference.
  Existing work gets a compact welcome and recent words before optional guidance.
  A fresh language keeps its beginner introduction. Sounds alone do not mark a
  language as established, since a fresh language includes starter sounds.
- Local-storage and backup guidance remains available at the top; returning-work
  copy is shorter. No notice dismissal or new storage writer was introduced.
- Syntax uses one labeled native view selector on small screens. Desktop retains
  its view buttons. Editing actions precede collapsible counts and shortcuts.
- Lexicon removes inactive page navigation when all matches fit one page. Rows
  selection remains available when more than 25 matches or a nondefault page size
  makes it useful. Multi-page navigation and jump controls retain their behavior.

## Verification

Type checking, production build, all 36 regression suites and static serving
checks passed. Chromium checked mobile first-action visibility, Syntax view
selection, collapsed counts, single-page controls, established-language content
order, Unicode word saving/export, and next/previous navigation with 60 synthetic
words. Thirty main-section landing scans (1440, 768, 375 CSS pixels) reported no
automated WCAG violations, page-wide overflow or uncaught JavaScript errors.

These are local browser checks. Full screen-reader sessions, physical devices,
field performance and comprehensive recovery/security testing remain outside
this usability change. No database, primary storage, schema or language-engine
behavior changed. Previous benchmark and security-review limitations still apply.
