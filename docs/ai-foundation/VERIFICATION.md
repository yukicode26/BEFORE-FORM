# Stage 4A verification — 17 December 2026

Fresh baseline before implementation: 32 files / 155 tests passed; coverage 84.04% statements, 84.60% branches, 81.42% functions, 92.58% lines. Lint, TypeScript, production build, Storybook build and final lint passed. The complete serial command exited 0. Baseline testing began 23:09 AEDT (12:09 UTC).

Final fresh run: 34 files / **204 tests passed**, both ordinary and coverage runs. Coverage: **85.30% statements, 85.31% branches, 83.37% functions, 93.63% lines**. Server modules: 92.94% statements, 90.41% branches, 94.11% functions, 99.00% lines. Executable startup entry is excluded from instrumentation and was checked by actual local startup; this is not 100% backend path coverage.

- ESLint: passed, including final lint after builds.
- TypeScript (`tsc -b`): passed, including backend modules.
- Production build: passed; browser bundle scan found no `ANTHROPIC_API_KEY`, official API URL or browser SDK override.
- Storybook production build: passed.
- Official SDK mocked-transport tests: structured schema, token preflight, response validation, truncation/refusal, usage, sanitization and retry disabled.
- HTTP tests on a real loopback socket with injected fake provider: host/origin/capability guards, body limits, invalid JSON, operation/configuration validation, successful response, duplicate request rejection and mapped authentication/rate/timeout/unavailable errors. No Anthropic traffic.
- Ledger tests: maximum-cost reservation, request/spend/rate/concurrency caps, restart persistence, unresolved reservations, observed usage, corrupt schema, storage failure and exclusive filesystem lock.
- Browser adapter/store tests: no automatic network work, safe errors, no Live fallback/retry, schema validation, independent copy, exact lock/value preservation, reload and JSON backup roundtrip.
- Storybook: new Mock generation → review → keep-copy interaction, plus all existing stories/assertions retained.

`node docs/ai-foundation/verify.mjs` passed Chromium, Firefox and WebKit: **75 viewport/accessibility checks** (5 states × 5 widths × 3 engines), three full integration journeys and **65 unchanged-file preservation hashes**. Widths: 320, 375, 768, 1024, 1440. States: approved workspace, generation controls, mock proposals, Live error, validated Live proposals. All scans had zero tested WCAG 2A/AA/2.1AA axe violations and no document-level horizontal overflow. Native summary was opened by keyboard; reduced motion was enabled. Actual backend status was checked in disabled mode; all “Live” browser requests were intercepted fixtures. No request occurred on initial load or navigation, no automatic paid request after reload, and original approved project data remained identical after failure and copy creation. No page errors were observed. Full results: [results.json](evidence/results.json).

Screenshots at 1440 and 375 px were saved for each state. Mock-proposal desktop/mobile screenshots were visually inspected. Automated accessibility is not a manual screen-reader audit. Full older Stage 3 browser script was not rerun; its core persistence and protection behaviour is covered by the existing test suite and the focused new three-engine journey. Previous evidence is preserved.

Failed checks and corrections:

1. Initial SDK typecheck rejected `service_tier: standard`; corrected to installed official SDK's `standard_only`.
2. NodeNext test import constraints: moved backend tests into the existing Node logic test project under `src/website/ai`; runtime backend imports keep `.ts` extensions.
3. Initial local HTTP tests failed with sandbox `listen EPERM`; rerun outside the restricted sandbox. Fetch could not reliably override Host in the test runtime; HTTP boundary tests now use Node's raw HTTP client for explicit Host checks. All passed.
4. Initial new Storybook assertion used a singular article query for two projects; corrected only the new assertion to `getAllByRole`. Existing assertions were unchanged.
5. Initial server startup found that `node:process` does not export named `once` at runtime; corrected to `process.once`. Actual localhost startup succeeded, Live disabled.
6. Initial preservation check reported intentional package/config changes; the Stage 4A verifier explicitly excludes those listed edits while preserving all prior shared components/CSS/test hashes. The original manifest is unchanged.
7. npm audit initially failed due sandbox DNS restrictions; rerun with network permission. Two moderate findings remain in existing dev-tool dependency paths (`glob`, `minimatch`). SDK addition did not upgrade existing lockfile package versions. No broad audit fix was run.

Non-fatal existing warnings: no MDX story files; large generated Storybook chunks. CI configuration was inspected separately: Node 24, lint, types, all-project coverage and both builds. No GitHub workflow was triggered, no commit/push/deploy performed. Real API availability, credentials, latency, creative quality and provider billing remain intentionally untested.
