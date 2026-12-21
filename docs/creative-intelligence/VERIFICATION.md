# Stage 5 verification — 18–19 December 2026

Latest follow-up: [accepted-refinement history investigation and 269-test verification](HISTORY-FIX.md). Earlier results below remain historical.


Follow-up: [Regenerate unlocked context-gate fix and fresh 262-test verification](BUTTON-FIX.md). Earlier Stage 5 results below remain historical.


Final checks/documentation completed around 08:04 AEDT, 19 December. Initial session start unrecorded; baseline test start is recorded below.

日本語: 保存データを消さず、通信をモックに置き換えて検証したで。Firefoxのaxeだけはクラッシュで未検証です。成功した検査と分けて記録しています。

Simple English: Tests use isolated projects and mocked API responses. Saved user data is not reset. Firefox axe checks remain unverified because the test page crashes.

| Check | Fresh result |
| --- | --- |
| Baseline | 241 tests / 39 files passed, lint and TypeScript passed; 18 December 23:47:31 AEDT test start. |
| All tests | 260 tests / 42 files passed, including existing tests and four new Storybook interaction states. |
| Coverage | 260 tests passed; statements 85.73% (1695/1977), branches 83.49% (1482/1775), functions 85.07% (536/630), lines 94.45% (1074/1137). |
| ESLint | Passed, including final lint after both builds. |
| TypeScript | `npm exec --no -- tsc -b` passed. |
| Production / Storybook | Both passed. Existing missing-MDX and chunk-size warnings remain. |
| New Stage 5 responsive journey | Chromium, Firefox, WebKit: each 55 viewport/state checks, 165 total; zero horizontal overflow; all three functional journeys passed. |
| New Stage 5 axe | Chromium 55 + WebKit 55 = 110 checks; zero violations. Firefox 55 final-run axe scans deliberately skipped after reproducible page crashes; these are not passes. |
| Widths | 320, 375, 768, 1024, 1440 px in every browser journey. |
| Keyboard / reduced motion | Isolated reduced-motion contexts; Studio action opened/focused refinement by keyboard; native/select/checkbox/dialog interactions covered. Manual screen-reader review not run. |
| Existing generation regression | Fresh 165 viewport/axe checks, all three engines, zero violations/overflow; saved genuine Stage 4B fixture replayed, no new provider call; 87 preservation hashes matched. |
| Existing full project journey | Fresh 120 viewport/axe checks, all three engines, zero violations/overflow; create/brief/discovery/generate/compare/apply/save/reload/restore/approve/handoff/export/import passed. |
| Actual data and controls | Real ledger hash unchanged; actual Live=false, Mock default, USD 0.10 budget, 1/1 requests, USD 0.0008841 estimated usage, concurrency 1. No user browser profile/localStorage accessed or reset. |
| Secret handling | Exact configured-key byte scan across source, server, docs, JSON, builds, Storybook and local verification logs: zero matches; server status checked without printing credential/capability. `.env` ignored and mode 0600. |
| CI | Read actual `.github/workflows/ci.yml`: Node 24, npm ci, lint/types, Chromium coverage, both builds/final lint and coverage upload. No remote CI invocation, commit or push. Additional local scripts cover Firefox and WebKit. |

The new journey covers ready, cancellation, failure, mock before/after comparison, selective acceptance, reload/restoration, Japanese remix coherence, manual remix, held generating state, intercepted Live-protocol success and all-locked state. It verifies exact palette/source preservation, unchanged unaccepted motion, approval clearing only for changed choices, version creation, persisted acceptance and zero actual provider requests. A single Live-labelled browser response per engine is **synthetic**, intercepted by Playwright; it is not another genuine Claude response. Screenshots used for review are clearly Mock examples.

Backend tests use ephemeral localhost sockets, fake keys, injected providers and in-memory usage ledgers. SDK tests inject responses without external traffic. Tests cover strict partial schemas, extra/missing/locked fields, selected subset, English/Japanese feedback and output-language choice, coherence context, stale results, rejection, backup/reload/restore, isolation, errors/cancellation, model/input validation, known usage on invalid results, duplicate requests and the existing shared request cap. Existing Stage 4 tests retain concurrent spending, timeouts, authentication, rate and storage-failure coverage.

Evidence: [new journey](evidence/browser/results.json), [existing generation](evidence/existing-generation/results.json), [existing full workflow](evidence/existing-workflow/results.json), [security scan](evidence/security.json). Local full logs: `/private/tmp/before-form-5-tests.log`, `before-form-5-quality.log`, `before-form-5-browser.log`, `before-form-5-regression.log`. Ignored coverage reports remain under `coverage/`.

Across both suites and the existing generation regression: **450 responsive checks**, **395 completed axe checks with zero violations**, and **55 explicitly skipped Firefox Stage 5 axe checks**. These counts include different workflow states, not 450 different pages.

## Failed checks and corrections

- Initial Node-facing protocol import pulled browser domain/data into NodeNext resolution. Moved the unchanged creative type declarations/constants into an environment-free module and re-exported the established domain API. A literal operation discriminator restored type narrowing. No compiler/library upgrade.
- New Storybook metadata initially required production props despite a seeded wrapper, and one role query used an unsupported `exact` option. Corrected story metadata and query; type checks passed.
- New checkbox wording duplicated an existing comparison label and caused two unchanged existing interaction tests to fail. Made the new functional label distinct; existing tests passed unchanged.
- A logic-only run inside the restricted sandbox failed localhost socket tests; rerun with required execution permission passed. No real provider request was involved.
- Browser restoration exposed a real discoverability gap: a project with refinements but no three-direction generation records restored its outer panel closed. Included refinements in the saved-content condition and added an application-level reopening regression story.
- Screenshot review exposed a mobile CSS pseudo-label collision and stacked checkbox presentation. Added only refinement-scoped Before/Proposed labels and compact 13px checkbox labels; approved base styling is unchanged. This is self-review, not human visual acceptance.
- Firefox headless axe repeatedly crashed during/after Japanese-result rendering. Injecting axe only once, running without overlapping test processes and disabling colour contrast did not resolve it. The final command uses `--firefox-skip-axe` and records `axeSkipped: true`/`violations: null`; all Firefox functional/responsive steps then passed. Chromium/WebKit execute full axe. The underlying browser/axe issue is unresolved; do not describe these skips as successful accessibility checks. Earlier partial runs are not counted as completed sweeps.
- The existing full workflow initially checked the import count before asynchronous file reading completed in WebKit. The Stage 5 copy now waits for the restored library count and saving completion; the final 120-check three-engine run passed. No product import changes were needed.
- Final complete test/coverage/build checks were rerun after source changes. Documentation-only changes do not imply a new browser run. Remote CI, paid refinement, manual assistive technology and actual provider billing checks were not executed.

## Reproduce without paid requests

```sh
npm test
npm run test:coverage
npm run lint
npm exec --no -- tsc -b
npm run build
npm run build-storybook
npm run lint
node docs/creative-intelligence/verify.mjs --firefox-skip-axe
node docs/creative-intelligence/verify-existing-generation.mjs
node docs/creative-intelligence/verify-existing-workflow.mjs
node docs/creative-intelligence/security-scan.mjs
```

Browser scripts assume the existing localhost preview on port 5174, create isolated contexts and intercept AI routes. Security scan reads local configuration without emitting the key and requires the preserved real server on port 8787 with Live=false. It makes status GETs only. Do not use the paid Stage 4B `run-once` script.
