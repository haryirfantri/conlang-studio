# Brand and interface consistency

Conlang Studio should feel like one language notebook across all workflows.
Consistency includes terminology, interaction and recovery behavior as well as
color and typography. This is the development standard for the feature revision.

## One source for each decision

| Concern | Owner |
|---|---|
| Product colors, fonts and semantic tokens | `frontend/tokens.css` |
| Shared control appearance and responsive behavior | `frontend/studio.css` |
| Ordinary React action variants | `frontend/components/action-button.tsx` |
| Primary section names and destinations | `frontend/sections.ts` |
| Workflow layouts | Their focused screen/component stylesheet |
| Linguistic rules and generation | Existing domain modules, independent of UI |
| Persistence, validation and recovery | Canonical WorkspaceCore transaction path |

Use the existing warm paper, ink-green and restrained editorial style. Page titles
use the shared serif; interface controls use the shared sans-serif; phonetic data
retains the dedicated IPA stack. Refer to tokens rather than copying color values
into screens. Linguistic role colors convey domain information and remain distinct.

## Controls and behavior

Use ActionButton's primary, secondary, quiet, danger, icon and soft variants.
Keep one primary action per editing surface. Specialized navigation, row controls
and interactive data widgets can retain dedicated components and semantics;
they should not masquerade as ordinary actions. React Aria owns press handling,
keyboard interaction and focus integration. Do not add a parallel button toolkit.

Icon-only actions need accessible names. Use explicit submit actions for forms;
helper actions default to button. Labels, validation feedback and save status
must explain what happens in the same terms across screens. A saved message must
follow successful persistence. Draft navigation, discard and recovery behavior
must stay consistent throughout a workflow.

## Consolidation sequence

1. Shared controls and explicit conventions: introduced in this revision. Existing
   React action buttons now consume one variant API; this does not replace every
   classic or specialist control.
2. Phonology now uses focused React/TypeScript components, typed domain commands
   and the existing persistence boundary. See `PHONOLOGY-MIGRATION.md` for its
   safeguards and verification.
3. Migrate the remaining workflows individually. Retire their replaced renderers
   and styles after equivalent behavior has been verified.
4. Remove obsolete bridge hooks and styling dependencies when no callers remain.
   Measure startup and large-workspace behavior before further storage or loading
   changes. Each concern retains one owner.

A visual redesign alone does not complete the architecture migration. Avoid
adding a parallel renderer, independent state copy or storage writer during it.
Each migration requires build/type checks, domain regression coverage, and browser
checks for its real editing, navigation, keyboard, Unicode and recovery behavior.
