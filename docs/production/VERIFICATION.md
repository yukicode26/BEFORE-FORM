# Stage 7 verification — 20 December 2026

## Fresh final results

| Check | Result |
| --- | --- |
| Pre-change baseline | 300 tests passed, ESLint and TypeScript passed |
| Complete tests | **307 tests / 49 files passed**; earlier cases preserved; seven additional navigation, public-policy and startup/recovery cases |
| Coverage run | 307 passed; statements **86.82%**, branches **85.44%**, functions **85.95%**, lines **95.11%** |
| ESLint / TypeScript | Passed; final lint after both builds also passed |
| Production build | Passed; approx. 423 KB JS / 131 KB gzip and 72 KB CSS / 14 KB gzip; no source maps |
| Storybook build | Passed; existing large-chunk-size notice remains non-fatal |
| Production artifact gate | Passed against six public files; CSP before scripts, no development archives/fixture markers/source maps/potential key matches; secret-free gate added to CI |
| Real built UI | Chromium, Firefox and WebKit complete Mock workflow passed at local production port 4174 |
| Responsive / axe | **255 scans**: 17 states × five widths × three engines; 320, 375, 768, 1024, 1440px; reduced motion; no document overflow or WCAG 2 A/AA and 2.1 AA axe violations |
| Browser security | Production Live option disabled, server-check UI absent, no prototype links, old archive selectors load Fieldnotes; actual API fetch rejected by CSP before route interception; no AI requests |
| Data protection | Stored corrupt bytes unchanged, invalid import graceful, locks/working direction/subset acceptance/history/restore/reapproval/export/import/reload pass; original notebooks preserved |
| API / usage security | Server-only ignored 0600 environment; Live=false/Mock; durable ledger byte-identical; 2/2 requests, USD 0.10, zero reservations; no exact-key artifact/log matches |
| Dependencies | Fresh npm production audit **0**; full development audit **2 moderate** entries, no high/critical |
| Usual Chrome | Bare root 5174 restores approved application and saved v8/0 approvals/2 locks; Projects shows all nine notebooks, project7 v5 and saved Claude results; built 4174 opens a separate empty Mock library, without altering the original origin |
| GitHub CI | Actual workflow reviewed and extended with the secret-free public artifact gate after the production build. Existing Node24/lint/types/Chromium coverage/both builds/final lint steps retained. Remote execution not performed |

## Workflow exercised in the actual production build

Root and historical archive URLs → empty library → invalid import → sample project → palette/typography locks → Mock three-direction generation → comparison/inspect → explicit unlocked application → cancelled Mock refinement → successful Mock refinement → accept Layout/Motion only → manual Remix → partial approval → full approval → brief/tokens/guide/Codex/Claude/JSON previews → keyboard copy → actual Markdown/JSON/TXT downloads → deduplicated package snapshots → reload → unapplied feedback blocks output → saved feedback requires reapproval → new package → restore older revision → pending approvals and retained snapshots → complete notebook backup/import with independent identity.

Every AI route is intercepted; the production CSP additionally blocks network connections. There were zero AI operation requests and no provider charges. Clipboard uses a scoped test stub; real downloaded bytes are compared with previews/contracts. Browser tests use isolated contexts, never the usual browser's localStorage. Corruption fixtures are created only in new contexts. Existing Node/backend tests also exercise mocked authentication/network/invalid response/timeouts/rate/concurrency/request-budget failures and no automatic retries; backend sources were unchanged.

The 17 scanned states are empty, invalid import, Mock proposal comparison, cancellation, Mock refinement, pending Handoff, partial approval, approved package, brief, tokens, guide, Codex, Claude, JSON, unapplied edits, restored pending draft and saved snapshots. Desktop/mobile screenshots and runtime results are in [evidence](evidence/browser-results.json). The approved application background is asserted explicitly, not just checked for overflow.

## Issues found and resolved

- Storybook startup-state stories needed default `children` args for the TypeScript component signature; corrected before successful test execution.
- The first routing change also rewrote embedded Storybook URLs, making unrelated saved fixture projects appear missing in four tests. Restricted default-root navigation to the real application while retaining explicit review links; all original tests now pass.
- Lazy loading the development-only recorded review changed its click timing and one coverage run timed out. Restored its original synchronous operation behind the development guard. Production tree shaking is verified to omit that fixture. Existing tests were not weakened or given larger timeouts.
- A verification script used the wrong refinement CSS selector; corrected to the existing panel, then reran the full journey.
- Artifact inspection initially compared raw HTML against unescaped quotes; Vite correctly HTML-escapes meta attributes. The checker now decodes quotes, and runtime tests verify the actual parsed CSP and blocked fetch. CSP was moved before scripts for reliable enforcement.
- Screenshot comparison caught shared token overrides caused by changed CSS import order at the application root. Restored the original order, asserted the approved background colour and reran tests, coverage, builds and all 255 production scans. Shared tokens/components themselves were never edited.
- Registry DNS access in the sandbox was blocked; the read-only dependency audit was rerun with execution permission. Local browser/socket/status checks also used required permissions. Blocked/failed attempts are not reported as passes.

## Remaining limits

- `glob` and `minimatch` remain two moderate **development-tool** audit entries (see [full audit](evidence/dependency-audit.json)); production dependencies audit clean. Advisory reports indicate fixes exist, but no package installation/update was performed in this stage. Keep the toolchain local and review a separately approved dependency maintenance change; do not use dev tooling as a public server.
- No host was chosen or deployed. HTTPS, actual response headers, portable `_headers` behavior, cache/rollback behavior and staged-host smoke tests must be checked on the chosen host after approval. The included nginx file is a location/header example, not a complete TLS configuration. Vite preview does not apply hosting `_headers` itself.
- Automated axe and keyboard interactions do not replace human screen-reader review, all physical devices, exhaustive contrast review of arbitrary generated palettes or final visual acceptance. Headless installed engines are not all OS/browser versions.
- Public Mock is deterministic and does not interpret feedback or call the selected Claude model. It does not provide a public Live service. Future public paid AI needs separately approved authenticated architecture and abuse controls.
- localStorage is per origin/profile, capacity-limited and not encrypted/cloud-synced. JSON backups are user-managed. No data migration or reset was added. Production-preview port 4174 intentionally has separate data from 5174.
- No Lighthouse performance benchmark, external penetration test, manual screen-reader audit or remote GitHub CI run was performed. No paid requests, installs, commit, push or deployment occurred. Human Stage 7 acceptance is pending; Stage 8 has not begun.

## Commands

```bash
npm test
npm run test:coverage
npm run lint
npm exec --no -- tsc -b
npm run build
node docs/production/check-artifact.mjs
npm run build-storybook
npm run lint
```

With the built app served locally on 4174: `node docs/production/verify.mjs`. It uses separate browser contexts and blocks AI routes. With the unchanged Mock-only local backend on 8787: `node docs/production/security.mjs` performs only status GET and local file checks. The latter and the local browser evidence script use the preserved local ledger baseline; the CI artifact gate requires no key, ledger or server.
