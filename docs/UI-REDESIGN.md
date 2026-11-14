# Notebook interface — feature-branch revision

This design replaces the earlier purple dashboard and generation wizard on
`feature/distributed-generation-settings`. It is a branch preview for review;
production remains on `main`.

## Direction

The interface treats a language as a working notebook. Warm paper surfaces,
ink-green controls, serif page titles, understated rules and a single shared
set of tokens replace gradients, decorative dashboard cards and stacked
navigation bars. Local IPA fonts remain available for sound and lexical data;
page typography does not replace phonetic coverage. No external font requests
or additional dependencies are introduced.

UI UX Pro Max's verified productivity/Flat Design guidance informed the low
visual noise, simple interaction states and restrained effects. Its generated
marketing-page layout was not applied to the application. Modern Web Guidance's
`css-layout` and `navbar` guides informed flexible tracks, shrinking content,
current-page semantics and a selected-state marker that does not rely on color.

## Workspace structure

- Desktop navigation starts with readable labels and a language selector. It can
  collapse to icons with tooltips; labels do not stack under those icons.
- The top bar provides location, command search, local save feedback, quick word
  creation and backup. It does not compete with the active screen's primary action.
- Overview shows the actual language identity, compact local-storage guidance,
  counts, direct workspace links and recent words. It imposes no required sequence
  and no inferred completeness score.
- Existing Lexicon, Syntax and other specialist views share the new typography,
  controls, surfaces and navigation. Their bounded domain workflows remain intact.
- Small screens use the existing accessible navigation dialog and quick destinations.
  Native controls replace wide local-navigation rows. The preview is identified
  in the footer as well as in the desktop header.

## Phonology

Sound system, Phoneme units & classes, and Context rules are the section views.
Inside the sound system, Syllables, Onset, Nucleus, Coda and Tone have direct area
navigation. Inventory/Availability and Generation settings are separate modes
within the same area. The current category has one owner in the interface;
the IPA form no longer repeats role and category navigation.

Generation settings is a single contextual editing surface. Position and pattern
selectors specify the scope; component sizes and sound/pattern frequencies are
visible together. Tone and pattern editors omit irrelevant size controls. A sound
filter supports longer inventories. Changing a filter does not discard edits.

An unsaved-change count and expandable before/after summary track the draft.
Saving is explicit, retains the current context and updates the saved baseline.
Discard restores that baseline. Area, category, mode and context changes retain
the existing discard guard. Invalid fields hidden by the sound filter are revealed
before native validation focuses them. Empty-role guidance opens the actual
pattern-availability editor. Advanced inventory opens the current category.

The 0–10 values retain their existing admission semantics. The redesign does
not change probability algorithms, formation profiles, workspace schemas,
transaction/recovery handling, saved results or seeded replay contracts.

## Verification

Validation includes type checking, a complete build, all 37 regression suites,
static-server checks, and Playwright browser checks using synthetic local data.
Browser scenarios cover scoped changes, draft review, filtering, native validation,
save/discard/reload, independent positions, canceled context/category/area changes,
inventory drafts, advanced-category routing, empty-role recovery, tones/patterns,
collapsed navigation, command search, Unicode words, backup downloads and mobile
navigation/focus restoration.

All 37 regression suites, type checking, build and static-server checks passed.
Thirty-three automated WCAG scans sampled all ten section landing states and
Phonology settings at 1440, 768 and 375 CSS pixels, with no automated violations,
page-wide overflow or uncaught errors. The interaction scenarios above passed.
Visual inspection additionally checked desktop, tablet and phone layouts. These
are sampled tests, not a claim of full screen-reader or physical-device
certification.
