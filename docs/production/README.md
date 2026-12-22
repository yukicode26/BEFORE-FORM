# Stage 7 — Production readiness

Stage 6, including Markdown/JSON data consistency, was approved by the human creative director in the Stage 7 instruction on 20 December 2026. Stage 7 prepares the approved Fieldnotes application for a **static, Mock-only public demo**. Nothing has been deployed. Stage 8 has not started.

## Preview and local setup

- Existing saved notebooks: [development app, same origin](http://127.0.0.1:5174/). This is now the default entry. The existing `?concept=fieldnotes-app` links still work.
- Actual production build: [local production preview](http://127.0.0.1:4174/). Different port means different browser storage. An empty library here does not mean your notebooks were lost.

Use Node 24 and npm, from this repository:

```bash
npm ci
npm run dev
```

No environment file, API key or backend is needed for the complete Mock workflow: create/sample project, brief/discovery, three directions, compare/inspect, locks, manual Remix, selective refinement, explicit acceptance, version restore, approvals and developer export. Mock feedback/language/model controls are deterministic simulations, not model interpretation. Personal projects stay in browser localStorage. Export complete project JSON regularly; browser data is not a cloud backup.

```bash
npm run build
npm run preview
```

The preview binds to `127.0.0.1:4174`, has no backend proxy, and is for local inspection only. Vite documents that its preview server is **not a production server**: [official deployment guide](https://vite.dev/guide/static-deploy.html).

Optional local AI development still uses `npm run dev:server` on `127.0.0.1:8787`, separate from the frontend. Preserve the private server-only `.env` and existing `.before-form` ledger. Keep Live disabled. Current authorization is consumed: **2/2 requests, USD 0.10 unchanged**. No further paid request is authorized. Do not rerun historical paid runners. [.env.example](../../.env.example) remains placeholders, not the current approved account limits. Never put keys in `VITE_*`: [official environment documentation](https://vite.dev/guide/env-and-mode.html).

## Production boundary

- Root `/` always loads approved Fieldnotes. In the production build, old library/prototype query parameters also resolve to Fieldnotes. No prototype links, stage-review banner or simulation-failure controls appear in its UI.
- Previous prototypes and the design-system showcase remain available in development at `?concept=comparison`, `?concept=fieldnotes`, `?concept=light-table`, `?concept=viewfinder`, `?concept=fieldnotes-refined` and `?library=1`, and in Storybook. They are excluded from production JS through a development-only lazy entry. Explicit archive links were updated so the new root does not break development archive navigation.
- Public builds disable server-check/Live UI and reject status/generation/refinement calls before `fetch`, even if called with a fabricated ready status. The built HTML CSP also uses `connect-src 'none'`. There is no public AI backend, runtime API key or server credential configuration.
- Model labels in Mock remain visible, with a clear $0.00 simulated explanation. Saved genuine Live provenance/usage stays readable after import; it is historical, not a new request. Local development retains the existing allowlist, token/response validation, no-retry provider, request/concurrency/rate/budget enforcement and durable ledger.
- Loading/empty/import failure/save/success states explain local storage and recovery. The startup error boundary offers reload and raw data download, never an automatic reset. Underlying storage conflict/quota/corruption handling and human approvals remain intact.
- Approved typography, colours, layout and shared components are unchanged. No database, auth, external assets, telemetry, service worker, new dependency or new product feature was introduced.

## Cloudflare Workers settings (prepared 22 December 2026, not deployed)

[wrangler.jsonc](../../wrangler.jsonc) uploads only `dist` as static assets. It has no Worker script, bindings, variables or secrets.

| Workers Builds setting | Value |
| --- | --- |
| Worker name | `before-form` |
| Production branch | `main` |
| Root directory | `/` (repository root) |
| Build command | `npm run build && node docs/production/check-artifact.mjs` |
| Deploy command | `npx wrangler@4.176.2 deploy` |
| Preview builds | Disabled |
| Build variables and secrets | None. Never add an Anthropic key |
| Node.js | 24, read from `.nvmrc` |

Dependencies install automatically from the lockfile. Unknown paths, including `/api/*`, return 404. Cloudflare reads `dist/_headers` and does not serve it. After deployment, recheck the headers on the real URL.

## Safe deployment plan — requires separate human approval

1. Review Stage 7 and choose an HTTPS static host and final stable origin. Review the dependency limitations in [verification](VERIFICATION.md). No host account or deployment was created.
2. Export full **project JSON** from each notebook at the current `127.0.0.1:5174` origin. Keep private backups. Handoff JSON is a coding-agent contract, not a notebook backup.
3. Build in a clean Node 24 environment with `npm ci` and `npm run build`, with **no API key or secret environment configuration**. Run the tests and inspect only `dist` as the release artifact. Never upload repository files, `.env`, `.before-form`, server, docs/fixtures, logs, coverage, source maps or Storybook.
4. Publish only `dist` to a private staging URL first after deployment approval. Do not deploy `dev:server`, Vite dev/preview servers, serverless AI handlers or an `/api` proxy. Return 404 for API paths. Keep Mock as the complete public experience.
5. Apply the included `dist/_headers` policy if the host supports that format. On other hosts translate it; an [nginx location example](deployment/nginx.conf.example) is included but is not a complete TLS site configuration. Require HTTPS, nosniff, no-referrer, blocked framing and disabled unnecessary permissions. CSP needs same-origin scripts/assets, inline **styles** for palettes/React Aria, no inline scripts/eval and no connections. [MDN CSP reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy).
6. Check actual deployed response headers; a `_headers` file is not portable or proof that headers were applied. HTML includes a CSP fallback, but `frame-ancestors` must be a response header. Revalidate `index.html`; use immutable caching only for hashed `/assets/*`. Avoid caching an API fallback or stale HTML. Test rollbacks as well as new releases.
7. Run the same full workflow against staging with all five widths, keyboard, reduced motion, axe and all three engines. Verify no outgoing AI traffic and no served source/secret paths. Test JSON export/reload/import and failed storage without using personal data.
8. At the final origin, import each backed-up notebook deliberately. Import creates independent IDs and preserves history/packages, never overwrites matching names. Existing local-origin data stays untouched. Do not clear localStorage. HTTPS/hostname/port/profile changes create separate browser storage, and private/incognito storage may be temporary.
9. Keep the previous immutable artifact for rollback on the **same** production origin. The root storage schema remains 2; no migration/reset was added. Back up before either release or rollback. A rollback to older code that cannot parse a newer handoff record must stop safely and retain raw bytes, not reset data.
10. Stop for human review before Stage 8 or release. Any future public paid AI service needs separate authenticated architecture, per-user quotas, secure secrets, abuse controls and deployment approval. The localhost endpoint must not be exposed publicly.

## Review evidence and files

See [verification](VERIFICATION.md), [browser evidence](evidence/browser-results.json), [security checks](evidence/security.json) and [dependency audit](evidence/dependency-audit.json).

[Desktop workspace](evidence/approved-workspace-1440.png) · [Mobile workspace](evidence/approved-workspace-375.png). Full-page workflow screenshots are also retained in evidence.

Existing files changed: `src/main.tsx`, `application/Application.tsx`, `application/navigation.ts` and its additive tests, `fieldnotes-refined/FieldnotesRefined.tsx`, `before-form/BeforeForm.tsx` (archive URLs only), `ai/service.ts`, `ai/refinementService.ts`, `ai/DirectionGeneration.tsx`, `ai/RefinementPanel.tsx`, `vite.config.ts`, `index.html`, README/roadmap/progress. New app-local files: `production/policy.ts`, its tests, `BootBoundary.tsx`, its stories, `boot.css`, `DevelopmentEntry.tsx`; `public/_headers`; this documentation, verification/security/artifact scripts and evidence; the additive CI artifact-check step. Existing shared components, domain models, project storage/schema, Handoff contract, backend/ledger, old test cases, packages and the ignored environment were preserved.

Optional future commit title, only after approval: `feat: prepare Fieldnotes as the default Mock production app`.

## Simple English summary

Fieldnotes is now the default app. The public build is a full Mock demo with no API connection. Existing notebooks stay on their current browser address. Use project JSON backups to move to a new address. Tests and release checks are documented. Nothing was deployed; final human review is next.

## 日本語の要約

Fieldnotesを標準の入口にしたで。公開用ビルドはMock専用で、APIにはつなぎません。今のノートブックは元のブラウザアドレスに残っています。別のアドレスへ移すときは、プロジェクトJSONでバックアップと復元を行います。まだdeployはしていません。次は人による最終確認です。
