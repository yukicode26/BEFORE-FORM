> **Stage 3 approved:** The human creative director approved Stage 3 in the Stage 4A instruction on 17 December 2026. Its design and persistence behaviour are preserved. Current development/review status is in the [Stage 4A report](../ai-foundation/README.md). Earlier pending-review statements below are historical.

# BEFORE FORM — Stage 3: Application Foundation

Stage 2のデザインと最後の文字調整は、2026年12月17日に人のクリエイティブディレクターが承認したでね。承認済みの見た目を保って、プロジェクト管理、自動保存、JSONバックアップを追加したよ。Stage 3の最終レビュー待ちだよ。

The approved Fieldnotes experience now has independent saved projects, automatic local persistence and complete JSON backups. Stage 3 is ready for human review. AI remains a deterministic mock.

## Preview and review path

- **Application:** http://127.0.0.1:5174/?concept=fieldnotes-app
- **Approved Stage 2 reference:** http://127.0.0.1:5174/?concept=fieldnotes-refined
- **Previous concepts:** http://127.0.0.1:5174/
- **Original shared-component demo:** http://127.0.0.1:5174/?library=1

The existing Vite server is running on 5174. If needed later, use `npm run dev -- --host 127.0.0.1 --port 5174 --strictPort`.

The application starts with an empty library on first use. Create a project or use **Create AFTER HOURS sample** to open a complete sample in the approved workspace. The Stage 2 prototype had memory-only state; no unsaved Stage 2 session is invented or silently migrated into the library.

Try locking a palette, generating alternatives, remixing elements and approving a draft. Reload to check restoration. Return to Projects to rename, duplicate, export or delete. Delete opens an accessible confirmation dialog. Importing the same JSON twice creates two independent identities and never replaces either original.

## Implemented behaviour

- Create, rename, duplicate, delete, browse and switch projects; names, derived status and last-modified dates are displayed.
- Every project owns its brief, discovery answers/prompts, source directions, decisions, locks, pending editor/remix selections, notes, revisions, approvals, saved handoff documents and mock usage events.
- Autosave persists project changes and pending edits. The saving indicator distinguishes saved, saving and unsaved/error states. **Save project context** and **Save feedback** still apply draft text to the creative brief and trigger a fresh approval review; they are separate from automatic device saving.
- Rename creates a current-context revision and clears current approvals. Duplicate preserves original history/locks/artefacts but gives the copy a new identity and name, so its current decisions require approval again. Historical names and approved handoff text remain exact.
- Restore appends a new draft, preserves previous versions and clears current approvals. Saving/reloading does not clear existing lock or approval states.
- Approved handoff copies/downloads are retained as typed documents linked to their exact approved revision. Imported handoff text must match the reconstructed approved revision.
- JSON export includes the entire project, history, pending drafts, original directions, handoffs and usage. Import validates before changing the library, assigns a new project ID and renders strings as text. No eval, HTML injection or code execution is used.

## Approval and visual preservation

The human explicitly approved Stage 2, including the final sans-serif typography and smaller decorative monospace labels, before authorising this stage. That is the design baseline, not a new approval of Stage 3.

The approved CSS file, all shared components, existing stories/tests, previous prototypes, dependencies and CI configuration remain byte-identical to the start-of-stage preservation manifest. Four existing source files were extended: entry-point routing, optional workspace persistence/provider hooks, project-specific source selection in remix, and the mock factory's optional source list. Defaults retain standalone Stage 2 behaviour.

The existing workspace receives a small project/saving toolbar in application mode. Its typography, colours, grids, controls and creative workflow remain in place. Only application-specific project-management styling was added. The workspace reports local autosave in application mode and keeps its original memory-only labels in the Stage 2 reference.

Reused public primitives: Button, Input, Select, Checkbox and Dialog. Dialog Docs and its controlled story were retrieved through native Storybook MCP; existing API/source/composition references were reused. No shared API or dependency was changed.

## Data model

Schema version **2** applies to the complete library and every saved project. Existing domain types remain the source of truth for creative values.

| Structure | Stored fields and purpose |
| --- | --- |
| `Library` | Schema version, active project ID, independent saved-project records |
| `SavedProject` | Stable ID, created/updated timestamps, session, editor drafts, three original directions, discovery questions, handoffs and usage |
| `Project` / `Snapshot` | Project name, idea/brief, three discovery answers, five typed choices with provenance, lock flags, approval flags and feedback |
| `Decisions` / `Values` | Four hex palette colours; display/body typography; art-direction, layout and motion descriptions |
| `Source[]` | Per-project direction IDs, names, rationale and all five creative elements. Imported directions are used by that project's remix and mock generation. |
| `EditorDraft` | Pending brief/feedback text, element-source selections and comparison choices; kept across switching/reload without prematurely approving or applying edits |
| `Revision[]` | Numbered snapshots, event kind, change descriptions, timestamps and optional restored-version reference. Remix and human approval are explicit event kinds. |
| Approval state | Current per-element flags plus timestamped approval events and exact values in history. Changed/restored values require review. No authenticated reviewer identity is claimed. |
| `HandoffDocument[]` | Version 1 document, ID, timestamp, revision ID and exact approved text. Historical documents remain linked to historical approvals. |
| `UsageEvent[]` | Mock provider outcome, start/end timestamps, request identity; token and cost fields are null rather than fabricated |
| `ProjectBackup` | Format identifier, schema version, export time and complete saved project |

Status is derived from saved content and pending edits (`Idea`, `Editing`, `Exploring`, `Approved`) to avoid a second, inconsistent status field. The current version has three fixed discovery prompts; incompatible prompt wording is rejected rather than relabelling old answers.

## Storage architecture and migration

`Application` composes the approved workspace and subscribes to `ProjectStore`. The store owns immutable project updates and a serialized autosave queue. It depends on an asynchronous `StorageAdapter` contract, not on browser APIs. A future database/HTTP adapter can replace the local adapter; no database, authentication or server route is present now.

`LocalStorageAdapter` initially uses the origin-local key **`before-form.projects`**. Reads, writes, runtime validation, migration and recovery are outside presentation components. Writes compare expected stored bytes before replacement. Where available, Web Locks serialize cooperating tabs; without Web Locks the expected-value check is a best-effort concurrency guard, not a database transaction. Storage events surface external changes and block overwriting until the user exports/reloads or explicitly recovers. There is no automatic multi-tab merge.

Save errors retain the latest work in memory and expose retry/backup actions. Missing storage begins empty; denied reads, malformed JSON and unsupported future versions do not overwrite the original data. A failed save is never labelled saved.

A version-1 decoder demonstrates migration from the pre-release shape (project IDs, timestamps and complete sessions) to version 2 by adding explicit editor state, questions, directions, handoffs and usage containers. It does not fabricate approvals or history. Migration is restored in memory but not written automatically: the user confirms recovery/upgrade first. The original bytes are copied to a unique `before-form.projects.recovery.*` key and verified before the new library is written. A backup or replacement failure keeps the original key protected. Recovery keys are retained in browser storage; automatic archive cleanup is not implemented.

Runtime validation checks the entire project and revision structure, exact current/last-snapshot agreement, lock enforcement in stored remix/generation events, approval changes, restoration references and approved handoff consistency. Unknown object fields are stripped at the boundary. Invalid JSON files leave all existing projects unchanged.

### Current storage limits

JSON input and serialized library size: 5 MiB. Library: 200 projects. Each project: 5,000 revisions, 2,000 captured handoffs and 10,000 usage events. Brief/answer/feedback text: 8,000 characters; names: 120. These are explicit validation bounds for this local foundation. Browser quota may be lower. Larger or invalid content is not silently truncated; errors preserve memory/original bytes. Backups contain full project content, but files above the current import limit require a later supported migration/tooling change to restore.

## Provider boundary

`CreativeProvider.propose(request, signal)` remains independent of React and storage. The existing domain `regenerate` service validates unknown responses, enforces exact locks after receiving the proposal, and records creative changes. The application injects the local mock using that project's own sources and separately observes usage outcomes. Cancellation remains supported when a workspace unmounts or projects switch.

Only mock requests run. No Claude SDK, API key, network AI service, billing or token estimation was added. A future Claude adapter belongs behind a server boundary with credentials, usage and cost controls; it is outside this stage.

## Files

Created under `src/website/application/`:

- `model.ts`: versioned library/project/editor/handoff/usage types and pure project operations.
- `schema.ts`: validation, import parsing, history/approval consistency, migration and encoding limits.
- `storage.ts`: asynchronous adapter contract, localStorage implementation, conflict guard and memory adapter.
- `store.ts`: project controller, serialized autosave, retries, recovery and subscriptions.
- `provider.ts`: provider-neutral observation of mock usage.
- `Application.tsx`, `application.css`: project library, file operations, saving feedback and accessible confirmations.
- `application.test.ts`, `Application.stories.tsx`: domain/storage tests and interactive application states.

Modified:

- `src/main.tsx`: adds the separate application route.
- `src/website/fieldnotes-refined/FieldnotesRefined.tsx`: optional session/editor/provider hooks, captured handoffs and application-mode text; original standalone mode retained.
- `src/website/fieldnotes-refined/domain.ts`: optional per-project source list for remix.
- `src/website/fieldnotes-refined/mockProvider.ts`: optional per-project source list.
- Project roadmap/progress and Stage 2 reports: approval and current-stage handoff.

Evidence and reproducible verifiers live in `docs/application/`: `preservation.json`, `verify.mjs`, `restart.mjs`, screenshots and JSON results. No existing test was removed or weakened.

## Screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Empty library | [1440px](evidence/empty-library-1440.png) | [375px](evidence/empty-library-375.png) |
| Saved projects | [1440px](evidence/project-library-1440.png) | [375px](evidence/project-library-375.png) |
| Approved workspace | [1440px](evidence/studio-1440.png) | [375px](evidence/studio-375.png) |
| Remix | [1440px](evidence/remix-1440.png) | [375px](evidence/remix-375.png) |
| Handoff | [1440px](evidence/handoff-1440.png) | [375px](evidence/handoff-375.png) |

Also captured: [rename validation in the mobile confirmation dialog](evidence/rename-validation-375.png). Project-library and workspace desktop/mobile screenshots were visually inspected. Automated captures are not human Stage 3 acceptance.

## Remaining limitations and review gate

Storage belongs to this browser and exact origin/port; there is no cross-device sync, account system, encryption service, server durability or authenticated approval trail. Browser clearing/private mode/quota restrictions can remove or block device storage. Keep JSON backups and wait for “Saved on this device” before closing. Storage failures leave current edits in memory, so export before discarding/reloading unsaved work.

This remains a small local foundation, not a large-history performance benchmark. Schema validation and localStorage serialization run on the client. Import validation is structural/consistency validation, not cryptographic authenticity. Arbitrary new discovery-question formats are not supported by this schema. Creative artwork is still an illustrative sample, and AI responses remain fixed alternatives rather than intelligent interpretation.

Required cross-browser journeys and WCAG scans pass. Additional broad Firefox axe scanning in a persistent-profile confirmation dialog crashed the browser twice; that optional scan remains unverified. Real Firefox restart/lock/approval checks were then isolated and passed. Physical-device and screen-reader testing, every OS storage permission mode and remote CI remain unverified.

Stage 3 awaits human review. Do not begin Stage 4, connect live AI, commit, push or deploy without explicit approval.

## Verification — 17 December 2026

| Check | Fresh result |
| --- | --- |
| Pre-implementation baseline | Lint before/after builds, standalone TypeScript, application/Storybook builds, 125 tests and coverage passed. Baseline coverage: statements/branches/functions/lines 84.45/86.11/77.57/92.47%. |
| Final `npm test` | 32 files, **155 tests passed**, 9.10s |
| Final `npm run test:coverage` | 32 files, **155 tests passed**, 13.79s; statements **84.04%**, branches **84.60%**, functions **81.42%**, lines **92.58%** |
| New tests | 24 domain/storage/provider tests plus six interactive application stories; all 125 prior tests retained |
| Lint / standalone TypeScript | Passed; final lint repeated after both builds |
| Production / Storybook builds | Passed; app JS 378.75kB, gzip 116.72kB. Existing empty-MDX-glob and generated-chunk warnings remain. |
| Chromium / Firefox / WebKit | Empty library, populated library and six workspace views at 320/375/768/1024/1440px: **120 viewport/axe cases**, zero document overflow and zero targeted WCAG 2 A/AA + 2.1 AA violations |
| Cross-browser journeys | Three passed: creation, pending-text autosave/reload, locks, generation, remix, approval, retained handoff, rename, duplicate, delete confirmation/cancel, JSON round-trip, invalid import, isolation, restore and context/discovery edits |
| Storage scenarios | 12 passed across three engines: corrupt bytes, unknown future version, quota failure and backed-up version-1 migration |
| True browser restarts | Chromium, Firefox and WebKit persistent profiles were closed and reopened; stored locks and approvals survived |
| Additional dialogs | Chromium: rename-validation modal passed all five widths; delete confirmation passed a broad axe scan. The additional broad Firefox persistent-profile axe scan crashed twice; see limitation above. WebKit extra profile-modal scan not repeated; ordinary confirmation journeys passed in all engines. |
| Preservation | 72 start-of-stage source/config/package hashes checked. Only four intentional source extensions differ; approved CSS, shared components, all previous tests and Stage 1 sources match. |
| CI | Actual workflow inspected separately and unchanged: Node 24, lint, TypeScript, Chromium install, all-project coverage, both builds, final lint. No remote run triggered. |

Evidence: [main results](evidence/results.json), [real restart results](evidence/restart-results.json), [preservation manifest](preservation.json).

Reproduce with Vite on 5174: `node docs/application/verify.mjs`. For persistent browser profiles: `node docs/application/restart.mjs chromium` and `node docs/application/restart.mjs firefox,webkit restart-only`. The latter isolates required restart behaviour from the known additional Firefox broad-scan crash. These scripts use temporary isolated profiles and do not touch the user's browser data.

### Failures and retries

- Baseline test and coverage were initially run concurrently. Coverage passed; the ordinary Storybook browser session timed out. A serial retry passed all 125. Final tests/coverage were run serially.
- TypeScript rejected parameter-property syntax under this repository's `erasableSyntaxOnly`; replaced it with explicit fields/constructor assignment. New Storybook queries used a Playwright-only `exact` option; removed the unsupported option without changing string matching semantics. An unused test import was removed after lint.
- Three new a11y story failures found a duplicate unnamed aside landmark and `role="alert"` on an inappropriate aside element. Added a unique accessible name and used a div for the alert; no rule was disabled.
- The first browser journey read a checkbox immediately after a keyboard event, before React rendered the new checked state. Added an explicit wait for the checked control. All three complete journeys then passed.
- Final review added visible/announced rename validation inside its modal and aligned duplicate created/updated timestamps. Final 155-test, coverage, lint, type and both-build pipeline passed afterward. The main three-browser run preceded those small modal/timestamp corrections; focused Chromium modal checks and final tests cover the final branches. Real restart checks subsequently passed in each engine.
- The optional broad Firefox persistent-profile modal axe scan crashed twice. No success is claimed for that scan. The regular three-engine WCAG matrix and required restart checks passed; physical-device/screen-reader and remote CI remain unverified.

Stage 2 approval is user-provided and recorded. Stage 3 has no final human visual/functional acceptance yet. New Stage 3 human design correction rounds: 0; internal test/UX fixes are listed above. Start recording: 2026-12-17 09:46:15 UTC (20:46:15 Melbourne); finish recorded in PROGRESS.md. These bounds include tools and human permission waits; active coding time and dialog counts are unrecorded. No productivity claims.

Suggested commit title only after explicit approval: `feat: add persistent Fieldnotes projects and validated JSON backups`.
