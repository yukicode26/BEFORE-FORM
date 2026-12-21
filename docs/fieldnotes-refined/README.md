# BEFORE FORM — Stage 2: Fieldnotes Refined

> **Approval recorded 17 December 2026:** the human creative director approved Stage 2 and the final typography. The design is frozen. Earlier pending-review wording below is historical. See the [Stage 3 report](../application/README.md).

Fieldnotesの読みやすさとノートらしい見た目を保って、ロック、リミックス、履歴、開発用の引き継ぎを追加したでね。最終的な見た目と操作の承認は、まだ人のレビュー待ちだよ。

Fieldnotes keeps its readable notebook style. You can lock choices, mix ideas, review history and export approved decisions. Human review is still pending.

## Preview URLs

The existing local Vite server uses port **5174**. Run `npm run dev -- --host 127.0.0.1 --port 5174 --strictPort` if it is no longer running.

| Preview | URL |
| --- | --- |
| Refined studio | http://127.0.0.1:5174/?concept=fieldnotes-refined |
| Side-by-side remix | http://127.0.0.1:5174/?concept=fieldnotes-refined&view=remix |
| Creative history | http://127.0.0.1:5174/?concept=fieldnotes-refined&view=history |
| Developer handoff | http://127.0.0.1:5174/?concept=fieldnotes-refined&view=handoff |
| Original Fieldnotes | http://127.0.0.1:5174/?concept=fieldnotes |
| Stage 1 comparison and all previous concepts | http://127.0.0.1:5174/ |
| Existing design system demo | http://127.0.0.1:5174/?library=1 |

Each direct URL starts a fresh session. Navigate inside a prototype to keep its working state. The history and handoff deep links therefore begin with the initial unapproved sample. Sample project remains AFTER HOURS, the Melbourne plant shop. The original Fieldnotes, Light Table and Viewfinder sources are unchanged.

## What changed

**Creative Lock.** Each of colour palette, typography, art direction, layout and motion has its own lock. Locks preserve both exact values and source provenance during regeneration and remix. Application logic merges only unlocked choices after validating provider output. The provider is not trusted to obey instructions. With all five locked, regeneration is disabled and the domain service never calls the provider. Failed or cancelled generation leaves the draft and history intact. Mutating controls are disabled during a request; a synchronous in-flight guard also prevents overlapping requests and stale edits.

**Creative Remix.** Compare any two of the three original directions side by side. Borrow each element with a button or use the labelled source selectors in the new-draft tray. Pending choices do not modify the current draft. Expand “Preview current and pending drafts” to inspect both compositions before applying. Applying creates a new revision; original directions stay unchanged. Locked source controls are disabled and the domain merger enforces the same rule even if called directly. Small screens retain a labelled, keyboard-focusable horizontal comparison surface and a vertically stacked selection tray.

**Creative History.** Meaningful edits append numbered, timestamped snapshots: lock/unlock, generation, remix, feedback, brief changes, approvals and restoration. Entries show changed elements and their sources. Inspect reveals exact values, lock state and historical approval state, and moves focus to that panel. Restore appends a new draft without deleting any earlier entry, brings back its brief/notes/locks/choices, and clears current approvals. A historical approval is never silently renewed by restoring it.

**Developer Handoff.** Approve individual elements or the five current choices together. Changing a value or its provenance invalidates that element's approval; project-context or feedback changes invalidate all five. Unsaved context/feedback edits block regeneration, remix application, approval and export. Unapproved creative values are withheld from the preview. All five approved and no unsaved edits enables copy and download. The brief includes exact approved values and sources, token JSON, layout and responsive requirements, interaction/accessibility requirements, feedback, approval history and coding-agent instructions. Prototype approval does not authorise production implementation, commits or deployment.

## Implementation

| File | Responsibility |
| --- | --- |
| `src/website/fieldnotes-refined/domain.ts` | Typed creative elements, projects, locks, approvals, immutable revisions, remix preview/application, restoration, provider contract, response validation and lock enforcement |
| `src/website/fieldnotes-refined/mockProvider.ts` | Deterministic 650ms local response, alternate source choices, cancellation and explicit failure simulation |
| `src/website/fieldnotes-refined/handoff.ts` | Builds a structured handoff from approved saved values; withholds pending creative values |
| `src/website/fieldnotes-refined/FieldnotesRefined.tsx` | Notebook navigation, working composition, comparison, controls, history inspector and export interactions |
| `src/website/fieldnotes-refined/fieldnotes-refined.css` | Stage 2-only styles layered on Fieldnotes; no changes to Stage 1 CSS |
| `src/website/fieldnotes-refined/domain.test.ts` | 45 domain tests, including all 32 lock combinations, malicious provider mutation, failures/cancellation, immutable originals/history and approved-only handoff |
| `src/website/fieldnotes-refined/FieldnotesRefined.stories.tsx` | Six documented stories and interaction tests: studio, locks/regeneration, remix, history, handoff and unsaved-feedback gating |
| `src/main.tsx` | Adds the separate `concept=fieldnotes-refined` entry; keeps previous routes |
| `docs/fieldnotes-refined/verify.mjs` | Browser, viewport, axe, journey, copy/download, focus, archive and preservation verification |
| `docs/fieldnotes-refined/preservation.json` | Start-of-Stage-2 hashes for 41 existing shared/Stage-1/dependency files |
| `docs/ROADMAP.md`, `docs/PROGRESS.md` | Current stage and review handoff |

New components remain feature-local. Reused public primitives: **Button, Checkbox, Input, Select and Textarea**. Native Storybook MCP documentation for Checkbox and Input and their source APIs were inspected; current-task Button/Select/Textarea documentation and composition examples were reused. No shared API, source, story, dependency, package configuration or neighbouring project was changed. Original CSS botanical studies and local system font stacks are retained; no external asset acquisition or generation service was used.

### Provider-independent boundary

`regenerate(session, provider, signal)` accepts any adapter implementing `CreativeProvider.propose(request, signal): Promise<unknown>`. Requests carry a cloned project, decisions, feedback and attempt number. The domain service validates the entire response, strips unsupported fields, then applies locks and records the resulting draft. No UI code parses provider-specific output, and the domain layer imports no React or vendor SDK.

The current response contract contains five named elements. Each carries a nonempty source string and a typed value: palette = four six-digit hex strings, typography = display/body strings, art/layout/motion = nonempty text. Text is bounded to 5,000 characters. Invalid responses fail without partially applying values. Validation is structural; it does not claim that generated art direction is good or that every palette combination meets contrast requirements.

For a future Claude integration, implement a server-side API route that keeps credentials and Claude-specific SDK/model/prompt handling on the server. A browser transport adapter should implement the existing provider contract and return the same provider-neutral shape. Keep runtime validation and application-enforced locks after the transport boundary; do not rely on prompt wording to preserve them. Server authentication, rate limits, cost controls and live provider integration are future work. No Claude code, live request, API key or provider package has been added.

## Screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Studio / locks | [1440px](evidence/studio-1440.png) | [375px](evidence/studio-375.png) |
| Original comparison / remix | [1440px](evidence/remix-1440.png) | [375px](evidence/remix-375.png) |
| Populated history / restore | [1440px](evidence/history-populated-1440.png) | [375px](evidence/history-populated-375.png) |
| Handoff | [Approved, 1440px](evidence/handoff-approved-1440.png) | [Pending, 375px](evidence/handoff-375.png) |

Also captured: [pending-remix composition preview](evidence/remix-pending-1440.png), brief, discovery, initial history and pending handoff. Captures use Chromium. Studio, comparison, populated history and handoff desktop/mobile evidence was visually inspected during review. Screenshot capture and automated checks are not human design acceptance.

## Verification

Fresh checks on 8–9 December 2026 Melbourne time:

| Check | Result |
| --- | --- |
| ESLint before and after builds | Passed |
| Standalone TypeScript `tsc -b` | Passed |
| `npm test` | 30 files, 125 tests passed during implementation; final all-project coverage run also passed all 125 after the last UI edits |
| `npm run test:coverage` | Final: 30 files, 125 tests passed; statements 84.45%, branches 86.11%, functions 77.57%, lines 92.47% |
| Application build | Passed; JS 276.92kB, gzip 85.42kB |
| Storybook build | Passed; inherited empty MDX-glob and large generated-chunk warnings remain |
| Chromium, Firefox, WebKit | Six refined views × five widths (320/375/768/1024/1440px) × three engines = 90 viewport/axe cases, plus a full journey in each engine |
| Accessibility and overflow | Zero axe violations in those 90 WCAG 2 A/AA + 2.1 AA scans; no document overflow. Comparison deliberately scrolls inside its own named region. |
| Interaction journeys | Exact palette/art locks across regeneration, all-locked disabled state, provider error/retry, locked remix controls, applying a mix, unsaved approval blocking, feedback, approval, download, history inspection/restoration, approval invalidation and context/discovery edits passed in all engines |
| Clipboard and downloads | Chromium copied text exactly matches the approved preview; downloaded file text exactly matches the preview in all three engines |
| Keyboard and reduced motion | Skip-link Enter focuses main; Space toggles a focused lock; visible focus outline; snapshot inspection receives focus; no decorative animation under reduced motion |
| Previous routes | Stage 1 comparison, all three prototypes and library demo load in all three engines, no uncaught page errors |
| Preservation | 41 start-of-stage file hashes matched, including shared components, all Stage 1 feature files and package manifests/lockfile |
| CI | Actual `.github/workflows/ci.yml` reviewed: Node 24, lint, TypeScript, Chromium install, all-project coverage, both builds and final lint. No remote CI run triggered. |

Machine-readable browser results: [results.json](evidence/results.json). Reproduce with the server running: `node docs/fieldnotes-refined/verify.mjs`. This environment requires approved browser execution outside its sandbox. The script asserts preservation before browser checks and fails if any engine is unavailable.

### Failures, retries and provenance

- Initial TypeScript check found a generic indexed-assignment mismatch; changed the helper to accept `Decisions[K]`. A later story used a Testing Library option supported by Playwright but not by Storybook's query; removed that option. Subsequent type checks, tests and builds passed.
- The first sandboxed curl could not reach the existing dev server. An approved attempt to start another server reported port 5174 already in use. Approved Playwright execution successfully used the original running server; no unrelated process was stopped.
- The first cross-browser journey reached WebKit but read a disabled state immediately after an input event. Added an explicit wait for React's rendered disabled control, then all three engines passed. No product guard or accessibility rule was removed.
- Visual review found that a mobile history inspection could leave the detail panel far below the clicked entry. Added focus movement to the named snapshot panel, tested it in Storybook and every engine, then reran final coverage, lint, types, builds and browser checks. This is an internal UX fix, not a human design correction round.
- An optional inspection command expected a coverage-summary JSON file that the configured reporters do not generate. It failed; the actual successful coverage output above is the measurement source. No reporter configuration or package was changed.

## Remaining limitations and review gate

All data and version history live in memory and reset on reload. Direct preview links do not share sessions. The sample art study remains AFTER HOURS even if the project brief is edited; it is a direction illustration, not a generated brand asset. Versions are a local creative record, not an authenticated or durable audit trail. No reviewer identities, multiuser permissions, persistent approval signing or backend exist.

The mock proposes deterministic alternatives from the three fixed directions. Feedback is preserved and passed through the provider interface but is not intelligently interpreted. Motion is described, not animated on demand. System fonts vary by platform. The handoff includes spacing/accessibility implementation defaults labelled separately from approved creative values; final token usage and contrast still need verification in the future project. Browser scans do not replace screen-reader, physical-device or human usability testing. Clipboard permission failures have a manual-copy/download fallback, but every OS permission mode was not tested.

Human selected Fieldnotes as the foundation for readability and workflow. Its visual identity is preserved. Stage 2 visual/functional acceptance remains pending. No production implementation, live AI integration, package installation, commit, push or deployment is included. Stop here for human review.

Suggested future commit title, only after explicit approval: `feat: explore Fieldnotes creative locks, remix, history and approved handoff`.

## Readability refinement — 9 December 2026

A subsequent human-requested small-text pass preserves the fonts, colours and headings. See the [before/after review and fresh verification](readability/README.md). Earlier screenshots and verification above describe the original Stage 2 delivery; the linked readability evidence records the updated typography.

## Typography balance — 9 December 2026

The latest requested refinement uses the existing sans-serif body font for workspace headings and restores small decorative labels while retaining readable functional text. See the [current typography review and before/after evidence](typography/README.md). Creative font specimens still represent their selected design decisions. Previous typography reports remain historical; current visual approval is pending.
