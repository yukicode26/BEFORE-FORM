# BEFORE FORM — Stage 1

3つの操作できる案を作ったでね。同じ題材で比べられるよ。最終案は決めていないで、見た目と操作の承認は人のクリエイティブディレクターにお願いする形だよ。

Three working concepts use the same fictional project. No winner has been chosen. Human creative approval is pending.

## Preview

Run `npm run dev -- --host 127.0.0.1`. This session uses port **5174** because 5173 was occupied. Vite may choose another free port in a later session.

| Preview | URL | Creative rationale and workflow |
| --- | --- | --- |
| Comparison | http://127.0.0.1:5174/ | A neutral introduction to all three approaches |
| Fieldnotes | http://127.0.0.1:5174/?concept=fieldnotes | An editorial notebook for deliberate thinking. Paper, forest ink, serif headlines, marginal process navigation. Read the brief, answer discovery together, compare and annotate before handoff. |
| Light Table | http://127.0.0.1:5174/?concept=light-table | A visual working surface. Cool blue, sans-serif type, offset sheets. Keep the source brief in view, pin a working board and write notes on the same surface before developing it. |
| Viewfinder | http://127.0.0.1:5174/?concept=viewfinder | A focused screening room. Aubergine, warm light, oversized serif type. One discovery question and one direction at a time; switch to a shared comparison before deciding. |
| Preserved design system demo | http://127.0.0.1:5174/?library=1 | Existing App and shared components remain available |

Sample: **AFTER HOURS**, a late-opening Melbourne plant shop for city renters and beginners. Every prototype has the same three creative directions: Quiet Growth, Night Garden and Common Ground. These are sample project directions, separate from the three product interface concepts.

Starts in Explore with populated sample data so review is quick. **New project** starts the empty journey. Use **Use sample project** to refill it. Workflow navigation preserves drafts. In Viewfinder, use Previous/Next question to inspect all three discovery questions. The horizontal workflow navigation scrolls on small screens.

## Scope and behaviour

- Idea → discovery → simulated generation → explore → compare → refine → handoff.
- Original graphic moodboards, visible hex palettes, typography studies, rationale and expandable image/layout/motion guidance.
- A deterministic delay, loading state, explicit error simulation, retry without clearing answers, and success feedback.
- Palette, type and voice controls; freeform creative notes; immutable saved version snapshots and restoration without deleting history.
- Handoff includes discovery answers, current human choices, feedback and a React implementation prompt. Copy with a manual fallback or download a plain text file.
- Semantic controls, visible focus, a skip link, reduced motion and responsive layouts. On macOS WebKit, default Tab navigation can skip links; the explicit skip-link activation was tested separately.

## Implementation and preservation

Existing `my-design-system` history, conventions, shared source and composition examples were inspected. Its `src/components` directory matched this checkout before implementation. Native Storybook MCP successfully supplied Button, Textarea and Select Docs. All three primitives are imported through the public component entry point; no shared API, story, design token source or accessibility behaviour was changed.

The three query routes mount independent workspace state and scoped themes. Domain data, types and brief generation live in `data.ts`; no remote requests or API keys are involved. Shared workflow mechanics avoid copying the same validation and version logic three times. Layout branches implement the sequential notebook, simultaneous pin-and-note surface and single-direction screening. New page-specific boards, comparison, history and handoff stay inside the feature directory. Existing demos remain under `?library=1` and Storybook. Neighbouring projects were only read.

All visual artwork is original CSS geometry. Fonts use local system stacks (Georgia, Arial, Arial Black, Trebuchet MS, monospace); no font files, stock photos, scraped assets or extra packages were added. Exact glyph appearance varies by platform.

## Files

Modified:

- `index.html`: page title and description.
- `src/main.tsx`: prototype entry point and preserved library route.
- `docs/ROADMAP.md`, `docs/PROGRESS.md`: Stage 1 handoff.

Created:

- `src/website/before-form/BeforeForm.tsx`: comparison and isolated workspace routes, original board composition and interactions.
- `src/website/before-form/before-form.css`: scoped semantic themes, layouts and original artwork.
- `src/website/before-form/data.ts`: deterministic sample responses, domain types and brief generation.
- `src/website/before-form/data.test.ts`: handoff content regression.
- `src/website/before-form/BeforeForm.stories.tsx`: documented concept examples plus version, empty, pinning and retry interaction tests.
- `docs/before-form/verify.mjs`: repeatable Playwright and axe verification using installed dependencies.
- This report and `evidence/`: desktop/mobile screenshots and machine-readable browser results.

## Screenshots

| Concept | Desktop, 1440px | Mobile, 375px |
| --- | --- | --- |
| Comparison | [Desktop](evidence/comparison-1440.png) | [Mobile](evidence/comparison-375.png) |
| Fieldnotes | [Desktop](evidence/fieldnotes-1440.png) | [Mobile](evidence/fieldnotes-375.png) |
| Light Table | [Desktop](evidence/light-table-1440.png) | [Mobile](evidence/light-table-375.png) |
| Viewfinder | [Desktop](evidence/viewfinder-1440.png) | [Mobile](evidence/viewfinder-375.png) |

Screenshots are Chromium captures from the running local app. All eight were visually inspected. They are evidence for review, not human acceptance.

## Limitations

AI is a fixed, explicitly labelled simulation. Input changes are carried into the brief but do not create new intelligent direction proposals. Creative notes are preserved as instructions; they do not synthesize new images or designs. All state lives in memory and resets on reload; version history is session-only. Export uses current draft values even if a version has not been saved. New project clears the current session. No backend, authentication, collaboration, persistent storage, live generation, production service or deployment is included.

System-font rendering differs across operating systems. CSS illustrations demonstrate art direction rather than a final photographic asset library. Automated accessibility results do not replace screen-reader, physical-device or human usability testing. Clipboard permissions vary; download and manual copying are available. No remote CI run was triggered. No concept was selected as a winner, committed, pushed or deployed.

## Verified results — 8 December 2026

| Check | Result |
| --- | --- |
| ESLint before and after builds | Passed |
| Standalone TypeScript `tsc -b` | Passed; final application build also type-checked |
| `npm test` | 28 files, 74 tests passed, final run 9.84s |
| `npm run test:coverage` | 28 files, 74 tests passed; 82.43% statements, 85.71% branches, 70.47% functions, 94.70% lines. Last run preceded only the main landmark tabindex addition; final ordinary tests followed that addition. |
| Production build | Passed; 248.20kB JS, 77.67kB gzip |
| Storybook build | Passed; existing empty MDX-glob and large generated-chunk warnings remain |
| Five viewport widths | 320, 375, 768, 1024, 1440px in Chromium, Firefox and WebKit; comparison plus each concept's Explore view = 60 viewport cases, no document overflow |
| Full journeys | All 9 concept/browser combinations passed: new project, empty handoff, sample input, discovery, simulated error and retry, explore, compare, selection, edits, save, restore, brief preview, download |
| All workflow stages | Six stages × three concepts × three browsers × five widths = 270 document-overflow checks passed |
| Automated accessibility | axe WCAG 2 A/AA and 2.1 AA tags: 60 viewport scans plus 54 stage scans at 375px, zero violations after the scroll-region fix |
| Keyboard and motion | Skip-link activation focuses main in each engine; reduced-motion animations absent; focus outlines present. WebKit allows its macOS default button-first Tab setting. This is focused coverage, not exhaustive keyboard/manual assistive-technology testing. |
| Screenshots | 8 Chromium desktop/mobile captures, visually inspected |
| Preservation | Shared component directory still matches `my-design-system`; no dependencies or shared components changed; `git diff --check` passed |
| CI | `.github/workflows/ci.yml` inspected separately: Node 24, lint, TypeScript, Chromium install, all-project coverage, application/Storybook builds, final lint. No GitHub run triggered. |

Browser evidence: [results.json](evidence/results.json). Reproduce with the dev server on 5174 and `node docs/before-form/verify.mjs`. The script uses already-installed Playwright and axe; browser execution needs permission outside this environment's sandbox.

Failures and retries: the first new-project story used the wrong accessible-name spacing; corrected the selector. An initial sandboxed browser launch failed with macOS process permissions; approved execution was used. A sandboxed test retry failed at loopback `listen EPERM`; approved retries passed. Browser axe found the comparison's horizontal scroll container was not focusable; added a labelled, focusable region. A new asynchronous story initially used unsupported assertion timeout arguments and checked before generation completed; replaced those with `waitFor`, then TypeScript and all 74 tests passed. A fresh-page skip-link test exposed WebKit's macOS default of skipping links with Tab; the final test accounts for that platform preference and explicitly verifies Enter on the skip link moves focus into the main landmark. No accessibility rule was disabled.

Human design correction rounds: **0**. Tool/test fixes are listed above and are not human design rounds. All three concepts remain candidates; no human visual/functional acceptance or production approval is claimed.
