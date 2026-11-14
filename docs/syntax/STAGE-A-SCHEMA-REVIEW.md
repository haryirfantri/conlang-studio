# Syntax Stage A — schema review and implementation gate

**Prepared:** 13 November 2026  
**Baseline:** saved Version 47, commit `eca7b60bb0963f7e29051c6688ce5284f3a29579`  
**Status:** Stage A candidate frozen for review. **Schema signoff is pending.**  
**Publication:** prohibited for this task.  
**Application changes:** none. The Syntax contract and prototype are not loaded by Version 47.

The supplied specification explicitly requires “No implementation of mutable Syntax data before a verified recovery path and schema-review signoff” and “One stage per controlled Work implementation cycle.” This packet completes the baseline/schema cycle. Stage B remains gated on approval of the concrete contract below; the existence of a working validator is not itself schema signoff.

## 1. Baseline findings

The actual Version 47 source differs from the specification's architecture heading: it already has a React/TypeScript shell and Lexicon, Vite builds, React Aria controls and TanStack Table. Specialist editors and the persistence/linguistic engine remain classic JavaScript. Retain this approved migration architecture. The pure JavaScript Syntax contract can serve both retained and React editors; do not revert the application to vanilla-only rendering.

| Responsibility | Actual source | Stage B integration requirement |
|---|---|---|
| UI shell, Overview, Lexicon, mobile navigation and search | `frontend/main.tsx`, `frontend/types.ts`, `frontend/studio.css` | Add Syntax as destination ten in the Language structure group; retain the other nine destinations and names. |
| Single workspace authority and typed UI bridge | `ui/legacy-bridge.js` | Expose read snapshots and validated commands through the same authority; no independent storage writer. |
| Language upgrade and persistence coordination | `dist/app.js`: `upgradeWorkspace`, `commitWorkspace`, `updateLanguage` | Invoke the pure Syntax validator without auto-populating absent syntax; use the current concurrency and failure paths. |
| Packing, integrity digest, current/fallback/quarantine bytes | `dist/workspace-core.js` | Additive field survives packing already; do not change workspace version or canonical storage keys just for an optional object. |
| Import preview, replace and Add as copies | `dist/workspace-backup.js` | Extend remapping before accepting live Syntax references. Preserve all-or-nothing validation and pre-write checkpoints. |
| IndexedDB checkpoints | `dist/recovery.js` | Whole-workspace recovery includes additive fields; restore must validate before committing. Checkpoints remain browser-local. |
| Legacy grammar notes and debounce | `dist/app.js`, `dist/grammar-autosave.js` | Keep `grammar.syntax` byte-for-byte and retain its save flow. |
| Existing linked examples | `dist/grammar-examples.js` | Remain the single sentence repository. Add impact handling before example deletion and stale-analysis detection after edits. |
| Word/sense edits and dependent removals | `dist/app.js`, `dist/removal-core.js`, `dist/list-removal.js`, `dist/semantics-ui.js` | Inspect affected Syntax records before commits. Never silently substitute another word/sense. |
| Descendant creation | `dist/descendants.js` | Explicitly decide whether Syntax is omitted or inherited as reviewed copies. Current constructor does not copy a full language and does not inherit Syntax. This is distinct from import/duplication. |
| URL/state registry | `dist/navigation.js`, `dist/location-state.js`, `dist/location-ui.js` | Add validated Syntax routes and guard unsaved changes; keep existing bookmarks. |
| Build, standalone preview and tests | `scripts/attach-modern.mjs`, `scripts/export-standalone.mjs`, `tests/run-all.mjs` | Keep self-contained export and preview-isolated storage; preserve the original classic-script order. |

The canonical application key is `conlang-studio-canonical-v1`; recovery DB is `conlang-studio-canonical-recovery`. Downloaded v47 standalone previews use their own v47 namespace. Stage-A browser recovery uses a separate explicitly named QA namespace. It never accesses the published site's workspace.

## 2. Recovery evidence

The packet includes `tests/fixtures/syntax/v47-nonproduction-backup.json`, a packed, integrity-checked **synthetic nonproduction workspace**. It has a real v47 sound-system configuration, three lexical entries, two explicit senses on one entry, a linked example, a custom class literally named `random`, Unicode/combining marks, original Grammar prose and a custom word-order description. It contains **no Syntax object**. It is a test backup, not a copy of the user's languages.

The Stage-A suite executes the actual v47 backup reader, language upgrader and replace planner in an isolated VM. It then exercises WorkspaceCore write/load, corruption fallback, quarantine, resume and a failed primary write. Original `grammar.syntax`, order, examples, and lexical references are asserted unchanged. An integrity-tampered file is rejected. The browser recovery walkthrough is recorded separately; a Node test is not presented as browser evidence.

The saved v47 commit and `V47-BASELINE-FINGERPRINT.json` provide the recoverable source baseline. No state-changing schema migration has run. Browser backups/checkpoints are not off-device backups, and whole-workspace restoration can roll back unrelated later work.

## 3. Syntax V1 root and lifecycle

`language.syntax` remains optional. Absence means no structured Syntax workspace; merely opening Syntax must not write a default object. The first explicit Syntax save may add this root:

```json
{
  "version": 1,
  "categories": [],
  "relations": [],
  "clausePatterns": [],
  "phrasePatterns": [],
  "constructions": [],
  "predicateFrames": [],
  "exampleAnalyses": []
}
```

All seven collections exist once the root is created. No categories, relations, S/O labels, word order, templates or syntactic facts are seeded automatically. All record types have stable `id`, nonempty `label` and `status` (`draft`, `active`, `archived`, `needs-review`); optional `description`, `notes`, `exampleIds` and `unresolvedReferences` share the common record contract. An active record is user-designated, not machine-proven.

- Unknown Syntax **versions** are rejected, preserving the original backup. Never silently drop them or treat them as v1.
- Safe unknown JSON fields are preserved unchanged as inert metadata. Newly interpreted reference semantics require an explicit contract/version upgrade; an unknown field is not automatically a link or rule.
- The validator is pure. It neither normalizes saved strings, repairs references, materializes defaults, writes storage, nor marks drafts active.
- New Syntax IDs use 1–128 ASCII letters/numbers/dot/underscore/colon/hyphen, beginning with a letter or number. User-facing labels and text support Unicode. Existing referenced IDs may use arbitrary nonempty strings up to 256 UTF-16 code units.
- IDs are unique per type within a language. Nested token, constituent, slot, participant and constraint IDs are also unique per nested type within that language, simplifying remapping. Never derive them from translated labels.

## 4. Reviewed record shapes

The exact types are in `syntax/model.ts`; executable checks are in `syntax/contract.cjs`. `candidate-not-for-import.json` is a complete offline schema fixture, not a backup approved for importing into v47.

| Record | Fields beyond the shared base | Interpretation |
|---|---|---|
| Category / relation | Shared base only | User-defined labels; neither presumes universal categories. |
| Clause pattern | `context?`, `orderMode`, `slots`, `constraints` | `orderMode` is specified, flexible, discourse-conditioned or descriptive. Array order is executable precedence only for specified mode. |
| Phrase pattern | Clause shape plus `arrangement`, `headSlotIds?` | Arrangement is continuous, discontinuous or unspecified. Zero, one or multiple declared heads are possible. |
| Slot | `id`, `label`, `optional`, `categoryId?`, `relationId?`, `semanticRole?`, `featureRequirements?` | Optionality is explicit. Category, relation and role remain separate; none is inferred from position. |
| Before constraint | `id`, `kind="before"`, `beforeSlotId`, `afterSlotId` | A bounded, typed local precedence statement. Other rule kinds remain prose until separately implemented. No executable code or regex. |
| Construction | `kind`, `conditions?`, `clausePatternIds?`, `phrasePatternIds?`, `featureRequirements?` | Kind is user-authored text, not a mandatory typological checklist. |
| Predicate frame | `wordId`, `senseId?`, `participants` | Sense links must belong to the exact referenced word. No inference of valency from gloss or class. |
| Participant | `id`, `label`, `semanticRole`, `optional`, `relationId?`, `featureRequirements?` | A semantic role is distinct from a grammatical relation. One, two, three or other bounded participant counts are supported. |
| Feature requirement | `key`, `value`, `paradigmId?`, `notes?` | Namespaced or custom keys. A linked paradigm is not evidence that a form can be realized; no morphology is silently generated. |
| Example analysis | `grammarExampleId`, `clausePatternId?`, `constructionIds?`, `sourceDigest?`, `tokens`, `constituents`, `checkStatus` | Only annotations and references. Sentence, gloss, translation and example word IDs remain in `grammarExamples`. Duplicate source fields are rejected. |
| Token | `id`, `kind`, `span?`, `wordId?`, `senseId?`, `morphemeId?`, `notes?` | Kind: surface, unknown, omitted or nonlexical. Missing lexical links are allowed. A sense requires an owning word. Omitted tokens have no surface span. |
| Constituent | `id`, `label`, `tokenIds`, `childIds`, `categoryId?`, `relationId?`, `semanticRole?` | Model-neutral groupings; noncontiguous token sets and shared subgroups are possible. Cycles and excessive depth are rejected. |

Legacy words without explicit saved senses expose a presentation fallback `sense-1` in `Semantics.senses()`. **Do not treat that fallback as an existing stored sense identity.** Link a frame to the word only, or explicitly save/review a sense before linking to it.

## 5. Unresolved drafts and stale source anchors

A missing reference is never silently accepted. A draft, archived or needs-review record may retain it with an exact marker:

```json
{
  "path": "/slots/0/categoryId",
  "targetType": "category",
  "targetId": "missing-category",
  "reason": "Exploratory category has not yet been defined."
}
```

Paths are JSON pointers relative to the owning record. Markers must correspond to actual inspected missing references. Active records may not contain unresolved markers. Valid unresolved drafts produce visible warnings, not a grammaticality failure. If a reference resolves again, the obsolete marker is reported for cleanup.

Token spans are half-open `[start,end)` indices measured in **Unicode code points**, not grapheme clusters, bytes or UTF-16 indices. A span requires a source signature. The signature covers the shared example's text, gloss, translation and linked word IDs. It is an FNV-1a source-change detector, not a security signature. A changed example produces a stale-source warning; anchors must not be automatically shifted or reinterpreted. A later editor must surface “Needs review” until the user rechecks them.

The initial `checkStatus` values are `not-checked`, `not-enough-information`, `manually-illustrated`, and `needs-review`. A draft/active record's lifecycle is separate from this evidence status. No field may claim “machine-checked” or universal grammaticality in this initial contract. Bounded checking results need a documented extension in Stage F.

## 6. Size and traversal limits proposed for signoff

| Item | Limit |
|---|---:|
| Each of seven top-level collections | 500 records |
| Shared Grammar examples | Existing 500 per language |
| Sentence / gloss / translation | Existing 6,000 UTF-16 code units each |
| Existing example's linked words | Existing 100 unique IDs |
| General Syntax text | 6,000 UTF-16 code units per field |
| Record / slot / participant labels | 160 UTF-16 code units |
| Slots per pattern / participants per frame | 100 each |
| Before constraints per pattern | 200 |
| Features per owner | 50 |
| Tokens / constituents per analysis | 200 / 100 |
| Constituent depth | 12 |
| Syntax JSON nesting / traversal budget | 24 levels / 100,000 values |
| JSON object fields / array items at generic traversal boundary | 2,000 |
| Syntax payload per language | 2 MiB UTF-8 |
| Errors and warnings returned | 200 of each |

The 2 MiB cap is an upper bound for Syntax, not a promise that the whole workspace will fit browser storage. Existing quota/error feedback and external backups remain necessary. Limits are intentionally conservative for local storage; increasing them requires tested changes, not a schema rewrite for ordinary users.

## 7. Reference and remapping map

All references are language-scoped. Sense IDs are word-scoped; copied word IDs and explicit sense mappings must be evaluated together.

| Source field | Target / scope | Add-as-copies operation required |
|---|---|---|
| `grammarExamples[].wordIds[]` | Lexicon IDs in same language | Existing remap retained. |
| All seven record `id` fields | Respective Syntax collection | Generate new IDs; preserve labels/text/status. |
| Slot category/relation IDs | Syntax categories/relations | Remap. |
| Constraint endpoint IDs, phrase heads | Slots in owning pattern | Remap using owning-pattern identity. |
| `exampleIds[]` | Shared Grammar examples | Remap example IDs consistently. |
| Construction pattern IDs | Syntax clause/phrase patterns | Remap. |
| Frame `wordId`, `senseId` | Existing Lexicon word and its explicit senses | Remap word and sense pair; no fallback sense invention. |
| Participant relation | Syntax relation | Remap. |
| Feature `paradigmId` | `development.paradigms` | Preserve or remap according to the morphology clone map; validate against the copied language. |
| Analysis `grammarExampleId` | Existing example | Remap; sentence text is not copied into the analysis. |
| Analysis pattern/construction IDs | Syntax records | Remap. |
| Analysis token/constituent IDs and their child/token links | Owning analysis | Generate and remap in one pass; preserve topology and discontinuity. |
| Token `wordId`, `senseId`, `morphemeId` | Lexicon/senses/Morpheme Bank | Use the same maps as all other copied records. |
| Constituent category/relation | Syntax collections | Remap. |
| `unresolvedReferences[].targetId` | Type named in marker | Remap known copied targets; retain genuinely missing targets with their reason. Do not falsely resolve them. |
| Analysis `sourceDigest` | Shared example source | Recompute after ID-only remapping only when original source matched; retain stale status if original text/source was already stale. |

**Confirmed Stage-A finding:** current v47 Add as copies remaps word IDs but leaves an unknown Syntax object untouched. The candidate fixture becomes referentially invalid after merge. A test asserts this known gap explicitly. Stage B must close it **before** enabling live Syntax save/import. Stage A does not advertise successful Syntax remapping.

Full-workspace replacement preserves IDs, but must validate Syntax before committing. Descendant creation is a separate choice: the safest initial behavior is no inherited Syntax unless explicitly requested, with an explanation. No unsupported clone path is treated as verified.

## 8. Deletion and editing decisions reserved for implementation

- Category/relation/pattern removal: show impacted slots, patterns, constructions and analyses. Offer cancel, explicit relink, or archive impacted records as needs-review/unresolved after a named checkpoint. Active records cannot remain silently dangling.
- Example removal: preserve current shared-source ownership. Offer cancel, remove attached analyses, or archive them with explicit missing-example markers. Never store copied sentence text as an invisible replacement.
- Word/sense/morpheme removal: extend the actual existing dependency preview and commit logic, including direct single-entry edits, bulk actions, bank-linked changes, and restoration.
- Example edits: detect signature changes and show stale analysis warnings without changing source text or guessing new anchors.
- Grammar prose: keep original `grammar.syntax` and its editor. A future copy-to-draft action is explicit and produces an unreviewed draft, not inferred rules.
- Existing order text: show as read-only context in Syntax; opt-in recognized-order draft creation only. No hidden synchronization with Settings.

## 9. UI wireframe and evidence

`review/Conlang-Studio-Syntax-Stage-A-Review.html` is a standalone **read-only** design study. It shows the proposed tenth destination's placement and six Syntax views. Choose Empty language or Illustrative fixture. Lists, inspector selection, shared examples and structural annotations can be explored, but it has no create/save/import/delete operation, no browser storage calls and no connection to user data. The sample labels are fixtures, not defaults.

The wireframe follows the approved v47/reference direction: violet actions, navy navigation, readable labels, compact lists/inspectors, explicit record/evidence statuses, and responsive tables. Its visual appearance is not evidence that the live Syntax module exists.

The production build, app and contract TypeScript checks, and all 31 regression suites pass. All 77 original v47 application assets remain byte-for-byte unchanged. Browser export/restore produced identical before/after exports, and all six wireframe views passed 30 width cases.

The full regression suite and the Stage-A contract suite are recorded in `STAGE-A-TEST-RESULTS.json`. Browser checks and limitations are in `STAGE-A-BROWSER-REPORT.md`. No tests claim screen-reader certification or complete WCAG conformance.

## 10. Risk register

| Priority | Risk / evidence | Required mitigation |
|---|---|---|
| Blocker | Import copies leave Syntax word references stale | Extend coordinated maps and validate the entire next workspace before commit. |
| Blocker | Existing word/sense/example removal does not inspect Syntax | Add visible impact planning, checkpoint and safe unresolved/archive decisions before the relevant stage is enabled. |
| High | v47 backup reader currently ignores unknown Syntax versions | Wire pure validation into load/import/restore and every supported mutation path before accepting live data. |
| High | Example text edits can invalidate token offsets | Source signature and visible stale-analysis status; no automatic reanchoring. |
| High | Specification architecture heading predates the actual React migration | Retain v47's mixed architecture and single persistence authority. |
| Medium | Apparent default sense identity is not a saved sense | Require explicit saved senses for sense-scoped references. |
| Medium | New Syntax navigation touches three route/name registries | Test desktop/mobile/search/history and all nine existing destinations. |
| Medium | Large annotations and nested graphs can stall local tools | Bounded validation, cycle/depth checks, page large record lists and avoid full revalidation per keystroke. |
| Medium | Unknown extension metadata may contain uninterpreted IDs | Preserve it as inert data; do not invent reference semantics or claim to remap future versions. |
| Medium | Browser storage/checkpoints are local and quota-bound | Keep existing error/conflict handling; export before destructive actions and keep a separate backup. |
| Release | Catalog permissions and broad accessibility/cross-browser testing remain unresolved | Preserve existing release limits; no publication or certification claims. |

## 11. Approval sought

Approve this **Syntax V1 contract, limits, reference/unresolved/staleness behavior, and the read-only UI direction** as the Stage-A schema signoff. After approval, proceed to Stage B: coordinated validation/remapping, the tenth navigation destination, Syntax Overview and category/relation/clause-pattern CRUD with isolated save/reload/import tests. Later stages remain separately reviewable as required by the specification.

This is a concrete schema review, not a request to reapprove the overall development direction or publication.
