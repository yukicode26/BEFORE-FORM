# Fresh Stage 4D verification — 18 December 2026

日本語: 新しい検証結果だけを記録したで。過去の有料テストと今回のモック検証は分けています。

Simple English: These are fresh checks. The earlier paid test is separate from this mock-only audit.

| Check | Result |
| --- | --- |
| Before implementation | 232 tests passed; ESLint and TypeScript passed. |
| Final `npm test` | 241 tests, 39 files passed, including existing logic and Storybook interactions. |
| Final `npm run test:coverage` | 241 tests passed; statements 86.31% (1444/1673), branches 84.99% (1178/1386), functions 85.28% (452/530), lines 94.24% (917/973). |
| ESLint | Passed before final builds and again after Storybook. |
| `npm exec --no -- tsc -b` | Passed. |
| Production build | Passed. |
| Storybook build | Passed; existing missing-MDX pattern and chunk warnings retained. |
| Three-engine generation checks | Chromium, Firefox, WebKit: 165 viewport/state scans, zero axe violations or horizontal overflow. |
| Three-engine full project journey | Chromium, Firefox, WebKit: 120 scans, zero axe violations or overflow; all three journeys passed; zero AI requests during Mock journey. |
| Widths | 320, 375, 768, 1024, 1440 px in both browser suites. |
| Reduced motion / keyboard | Reduced-motion browser contexts, programmatic focus and keyboard comparison opening, semantic form controls/dialogs, axe scans. Manual assistive-technology review not performed. |
| Preservation | 95 pre-audit source files hash-identical, excluding the two intentional server fixes; all frontend/shared/prototype source unchanged. Real usage ledger hash-identical in both browser suites and final security scan. |
| Private HTTP paths | Seven variants denied with 403. |
| Exact-secret scan | 363 artifacts plus server status checked; zero credential matches; `.env` ignored, 0600, Live=false. |
| Dependency audit | Full: two moderate dev-tool entries remain (exit 1). Production only: zero vulnerabilities (exit 0). |
| CI workflow review | Inspected `.github/workflows/ci.yml`: Node 24, npm ci, lint/types, Chromium coverage, both builds, final lint, coverage upload. No remote CI run or repository write was triggered. Local cross-browser scripts are separate; CI currently installs Chromium only. |

Full command output was retained locally at `/private/tmp/before-form-4d-checks.log`; coverage reports are in ignored `coverage/`. Machine-readable browser/security/dependency evidence and screenshots are in `evidence/`.

New HTTP tests use ephemeral localhost sockets and injected providers/in-memory ledgers. SDK network calls are replaced by a fake fetch; the saved Stage 4B response is the only genuine response fixture. Browser `/api/ai/**` routes are intercepted. No actual generation endpoint was invoked in this audit; real backend status GETs only.

## Failed checks and corrected verification attempts

- An initial new test used `Promise.withResolvers`, unsupported by the repository's ES2023 type library. Replaced it with a local deferred-promise helper; no compiler/library upgrade. TypeScript then passed.
- First full-journey automation used an exact accessible-label matcher that did not match the existing wrapped model select. Corrected the test locator.
- Next attempt navigated away before the deterministic mock generation had completed, cancelling it. Corrected synchronization to wait for both the visible saved-success state and the persisted successful generation. No product data loss or UI fix was needed. The final three-engine journey passed.
- The full dependency audit remains a failed security check due to the two documented dev-tool warnings, despite safe compatible patches. No force upgrade or unsupported major override.
- A final consolidated suite was rerun to retain an unambiguous complete command log after earlier tool-output truncation. All commands exited successfully. Browser suites were not needlessly repeated after their final passing runs; subsequent changes were audit scripts/documentation only.

Stage 4B's 12.388-second, 816/1605-token live request is historical evidence, not a new Stage 4D measurement. No new real provider latency/authentication/model availability or billing result is claimed.
