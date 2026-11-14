# Syntax Stage A — browser evidence

Date: 13 November 2026. Chrome cloud browser, managed local preview. No publication. No interaction with the production origin.

## Isolated Version 47 recovery walkthrough — PASS

The exact v47 standalone HTML was copied for QA with only storage/recovery namespace substitutions: `conlang-studio-syntax-stage-a-qa-v1` and `conlang-studio-syntax-stage-a-qa-recovery`. No Syntax code was added to that app.

1. Opened the isolated preview and used Language settings → Import or restore JSON.
2. Previewed the synthetic v47 workspace backup. It showed one test language, three lexical entries and zero bank entries.
3. Explicitly selected Replace workspace and committed. The app reported a saved recovery checkpoint.
4. Exported the restored test workspace through the visible JSON download control.
5. Changed Description/history to “Temporary changed value to prove restoration.” and saved it.
6. Imported the browser-exported JSON, approved replacement and committed.
7. Reloaded. Description/history returned to the original nonproduction description; custom order remained exactly “topic-first, otherwise flexible”.
8. Exported again. WorkspaceCore unpack/integrity checks and a deep comparison prove that before/after browser exports are identical. Original Grammar prose, linked examples, vocabulary and combining marks also match the original synthetic fixture. No `syntax` object was created.
9. Opened Recovery checkpoints and observed named “Before restoring workspace JSON” checkpoints with the expected entry counts.

The retained file `V47-BROWSER-VERIFIED-TEST-BACKUP.json` is this browser-exported **synthetic** test copy. It is not a backup of the user's actual language data.

## Read-only design study — PASS for sampled checks

- Six proposed views are reachable and display their intended content.
- Empty language begins with zero structured records and no invented default order or grammar facts.
- Illustrative fixture shows multiple orders, head-initial/head-final/descriptive phrase alternatives, optional participants, separate role/relation/position labels, a shared example and a discontinuous grouping.
- Native keyboard activation opens Phrase structure and selects its alternate record. Focus recovery after view/inspector updates was checked.
- Examples display combining marks, explicit code-point spans, linked lexical forms and a zero/omitted item with no surface position.
- The token table has an accessible name. Buttons and fixture selector have visible/accessibility labels; selected view/record states are explicit.
- All six views checked at iframe widths 320, 375, 768, 1024, 1440 px: 30 cases, no document-level horizontal overflow. Exact scrollbar-adjusted widths are in `STAGE-A-RESPONSIVE-EVIDENCE.json`. Wide annotation tables scroll within their own region.
- Styles include reduced-motion handling and focus outlines. These were inspected in source and sampled visually; no operating-system preference emulation or physical-device test is claimed.
- No application-relevant console errors appeared in the sampled design-study interactions. The browser extension separately logged metadata-delivery errors, which are not application errors.

## Boundaries

This is an independently rendered read-only wireframe, not a functioning Syntax editor or a tenth destination in the actual app. The original nine sections remain the v47 baseline. No Syntax save, delete, import or merge action was exposed. Current v47 merge/removal limitations are recorded as blockers for later stages.

No full screen-reader, physical touch, Firefox/Safari, zoom/text-resize, security, performance or WCAG certification was performed. The 500-pattern validation timing in the Node report is a local contract benchmark, not browser interaction latency.
