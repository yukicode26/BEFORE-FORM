# Stage 4C verification — 18 December 2026

## Fresh baseline

Before implementation: **204 tests / 34 files**, lint and TypeScript passed. This is a fresh run, separate from Stage 4B's real request and Stage 4A's earlier coverage/build evidence. Baseline tests began 08:46:25 AEDT (17 December 21:46:25 UTC). No upstream operation was used for this baseline.

## Final local checks

The final serial command exited 0:

```sh
npm test
npm run test:coverage
npm run lint
npm exec --no -- tsc -b
npm run build
npm run build-storybook
npm run lint
```

- **226 tests / 36 files passed** in ordinary and coverage runs. All existing assertions remain; new tests/stories cover generation records, model selection, response-model mismatch, per-model reserve/settlement, persistence, legacy imports, metadata rejection, lock/approval preservation, explicit application, all-locked no-op prevention, restoration and interrupted-state recovery in StrictMode.
- Coverage: **86.02% statements, 84.51% branches, 84.73% functions, 94.25% lines** in the configured combined coverage report. Server modules: 93.40% statements, 90.50% branches, 94.87% functions, 99.02% lines. Startup entry remains excluded from coverage and is checked by actual Live-disabled local startup.
- ESLint, TypeScript, production and Storybook builds, and final lint: passed.
- No package install, shared component change or approved prototype CSS change. Existing stories/assertions retained. Optional workspace labels and locked-source fallback preserve defaults for older prototypes.
- Existing non-fatal no-MDX and large Storybook bundle warnings remain. Existing dev-tool audit findings were not repaired or re-audited in this stage.

## Browser checks

`node docs/live-generation/verify.mjs` passed **Chromium, Firefox and WebKit**, with **165 viewport/axe checks**: eleven states × five widths × three engines. Widths: **320, 375, 768, 1024, 1440**. States: ready, model budget exceeded, generating, saved proposals, current/selected comparison, applied proposal, cancelled, failed, consumed request budget, API unavailable, legacy import.

All recorded scans had zero tested WCAG 2A/AA/2.1AA axe violations and no document-level horizontal overflow. Keyboard opened the generation panel; the confirm/cancel Dialog, reduced-motion setting, proposal focus and existing shared focus behaviour were exercised. These checks do not replace manual screen-reader validation.

Each engine's full journey verifies:

- No automatic AI/status request on initial load.
- Model choices and an Opus estimate that cannot fit the unchanged budget.
- Duplicate prevention while an intercepted request is held in-flight.
- Three fixture proposals shown and automatically stored with Live provenance/token metadata; creative session unchanged before explicit application.
- Saved results immediately visible after reload; next operation resets to Mock.
- Comparison/cancel leaves the session exact; explicit apply keeps locked palette value/provenance and its approval, changes unlocked values and clears their approvals.
- Cancellation and invalid response retain the current creative session, append lifecycle history and do not fall back/retry.
- Request limit and offline states block further Live generation.
- An old real-response backup opens its saved directions visibly with honestly unknown legacy provenance.

**All browser AI routes are intercepted.** SDK/server tests inject fake transports/providers, and stories replay the saved fictional Stage 4B fixture. Mocked server conditions are independent fixtures; changing fixture counters is not a reset/increase of the real budget. The real `.before-form/usage.json` is compared byte-for-byte before/after the browser run and is unchanged. No paid endpoint is exercised. Results: [results.json](evidence/results.json).

**73 preservation hashes** match the pre-Stage-4C source manifest after explicitly listing intended edits. Shared components, source tests not extended, old prototype CSS and original stories are included in that protection. The original manifest is preserved.

Desktop/mobile screenshots were saved for saved proposals, comparison, applied proposal and legacy import. Desktop saved proposals and mobile comparison were visually inspected. They replay fixture data, not a new live response. Their usage values describe mocked backend conditions, not current real account billing.

## Corrections and retries

- Existing 204 tests continued passing after the first implementation.
- A newly added provider-factory test required an explicit default for its optional selected-config parameter; TypeScript caught this and the final full command passed after correction. No production request was involved.
- Preservation verification initially flagged appended tests as changes. The intended-edit list was updated explicitly; old assertions were retained, the manifest was not rewritten, and the final verifier passed.
- Final checks also covered interrupted-history idempotence under StrictMode, correct saved-Live versus next-Mock labels, no-op application prevention and unclipped model selectors.
- All retries were local mocked verification. No live request was retried or attempted.

## CI and unverified limits

The actual `.github/workflows/ci.yml` was inspected separately: Node 24, lint/types, all-project coverage, production/Storybook builds and final lint. No GitHub workflow was triggered and no commit/push/deploy was performed.

No new real API availability/latency/quality/pricing-bill test, account-specific Sonnet/Opus access check, full legacy browser-script rerun or manual assistive-technology audit is claimed. Earlier Stage 4B Haiku live success remains historical. Backend remains localhost-only, Mock default, Live disabled, budget USD 0.10 and consumed request limit 1/1. Partial AI regeneration remains out of scope.

## Ordinary-browser access follow-up

After human feedback, the production app gained **Open saved Claude directions** and `?concept=fieldnotes-app&review=stage4b`. It imports the recorded real response append-only into the browser that opens the link, selects the same record on repeat, and shows Stage 4C proposals with actual saved metadata. Two unit tests and one production-component interaction story cover preservation/idempotence and inspection. Fresh follow-up checks: **229 tests / 37 files passed**, TypeScript, ESLint, production/Storybook builds and final lint passed. Normal Vite HTML/Application/recordedReview module each returned HTTP 200 with the new entry present. No new paid request; real usage remains 1/1 and USD 0.0008841, Live disabled. No fresh full coverage/cross-browser sweep is claimed for this small follow-up. The preserved test-file allowlist now explicitly includes the appended Application story; the historical 73-hash result above is unchanged historical evidence. Native/browser control host was unavailable; the human's active tab was not inspected or altered directly.

## Actual usual-browser investigation and fix

Native Google Chrome UI was available in the next investigation. The human's real tab showed ERR_CONNECTION_REFUSED: the Vite process had stopped. Restarted Vite on the same 127.0.0.1:5174 origin; no storage reset was needed. Actual UI restoration showed the seven existing notebooks and the real saved set. A second confirmed navigation defect was corrected: the persistent workspace wordmark linked to old Stage 2. It now goes to application Projects. Project rows list the three saved names and open/focus the latest successful set via Compare saved directions. Review commands are consumed into canonical same-origin project/proposals routes; missing IDs show an origin-specific message; failed/blocked storage is not bypassed.

Verified in the human's Chrome (not an isolated profile): Projects → recorded review → all three directions → inspect Night Shift Market → reload → saved set restored → wordmark returns to Projects → reopen comparison. Existing seven notebooks, target project's six versions, current Lamplight choices and locked Quiet Growth palette remained. Only view/navigation state changed; no apply/generate/delete/clear operation. Final tab left displaying the three saved proposals. Real usage ledger remains one successful request, USD 0.0008841. No new paid request.

Fresh final local results: **232 tests / 38 files passed**, lint, TypeScript, production build, Storybook build and final lint passed. New tests cover review query priority (including tracking/old route flags), same-origin canonical URLs and Projects direct comparison/focus/wordmark destination. Initial lint caught synchronous state updates during restored URL handling; the final implementation queues cancellable restoration after store readiness and passed checks. Historical full coverage/three-engine counts above were not rerun in this targeted follow-up. The verifier's intentional-change list includes the main route and app-only row styles; the original preservation manifest is unchanged.
