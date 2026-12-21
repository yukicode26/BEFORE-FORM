> **Stage 4A approved:** Human approval received in the Stage 4B instruction on 18 December 2026. The first paid request is still pending separate human initiation/approval. See [Stage 4B setup and exact budget](../first-live-test/README.md); the USD 0.05 defaults below describe Stage 4A, while the private Stage 4B test configuration uses USD 0.10.

# BEFORE FORM — Stage 4A

Stage 3, including project persistence and the approved Fieldnotes typography, was approved by the human creative director in the Stage 4A instruction on 17 December 2026. Stage 4A prepares an integration; it does not authorize a first live connection. No API key has been requested or added. No real Anthropic request has been made. No commit, push or deployment is authorized.

## Review locally

- Application: http://127.0.0.1:5174/?concept=fieldnotes-app
- Approved memory-only prototype: http://127.0.0.1:5174/?concept=fieldnotes-refined
- Earlier concepts: http://127.0.0.1:5174/

Create/open a notebook (the AFTER HOURS sample has complete discovery answers). Open **Generate three creative directions** above the approved workspace. Mock is always the initial mode. Generate, compare the three proposals and choose **Keep directions as a new project draft**. This creates a separate notebook; the original project and approved decisions are untouched. The copy retains exact current decision values, their provenance, locks and history, and requires fresh approval. Choose new elements through the existing Remix workflow, which enforces locks in application logic.

The panel is collapsed initially. All previous workspace typography, CSS, navigation, refinement interactions, saved data and shared components remain intact. Live selection controls only the new three-direction operation. The existing **Regenerate unlocked** tool remains explicitly simulated. No network request, including server status, happens automatically from the new panel. Configuration checks require **Check local server**. Mock works without the backend.

## Local development

Use Node 24 (the repository's existing runtime) and the lockfile with `npm ci`. Two terminals:

```sh
npm run dev -- --host 127.0.0.1
npm run dev:server
```

Vite uses port 5174 and proxies `/api/ai` to `http://127.0.0.1:8787`. The backend binds **127.0.0.1 only**, regardless of environment settings. The server runs erasable TypeScript using Node's native support; no Express, tsx, database, auth package or process runner was added. The official `@anthropic-ai/sdk` is the only new direct dependency (locked to 1.22.0 in package-lock.json).

No `.env` is needed to review Mock mode. `.env.example` contains placeholders only. If preparing a private configuration later, copy that file to `.env`; leave `BEFORE_FORM_LIVE_ENABLED=false` until a human approves the first connection. Actual environment files and `.before-form/` are Git-ignored. Never use a `VITE_` variable for a secret. Do not put the API key in browser storage, source, requests from the browser, screenshots or logs. **Do not supply a key in this review.**

The backend startup log shows only the local address and availability, never credentials. SDK logging is off, the upstream URL is fixed to the official Anthropic API, and SDK automatic retries are disabled. Do not expose either dev server through a public tunnel, forwarding rule or public reverse proxy. This is a local development service, not a deployable authenticated product backend. Changing backend port requires updating the Vite proxy; supported browser origins remain localhost/127.0.0.1:5174.

## Architecture

```text
DirectionGeneration (explicit user action, Mock default)
  → AIProvider<Brief, DirectionResult> abstraction
    → deterministic local mock, or same-origin HTTP Claude adapter
      → Vite loopback proxy
        → Node localhost HTTP boundary
          → durable reservation ledger
          → official Anthropic SDK (count_tokens, then messages.create)
          → runtime direction validation
  → validate browser response
  → review three proposals
  → validate again and save an independent project copy
```

`src/website/ai/protocol.ts` is environment-free and contains the shared generic provider contract, bounded request parser, JSON schema and independent response validator. The existing `CreativeProvider` now extends that generic contract; its original method and regeneration/lock logic are unchanged. The three-direction capability uses the same contract with its own request/response types. `service.ts` contains browser mock/HTTP adapters and maps validated proposals into the existing `Source`/`Decisions` types. It contains no Anthropic SDK or key access.

`server/config.ts` reads server-only environment values, validates caps and restricts models to a documented pricing catalogue. `provider.ts` implements the Claude adapter. `http.ts` owns request validation, local access protection, deadlines and sanitized errors. `ledger.ts` owns budget persistence; `index.ts` starts the localhost process. Presentation, provider and storage logic stay separate.

`GET /api/ai/status` returns safe readiness/model/usage information and a random process-local capability token. `POST /api/ai/generate` requires that token, exact JSON content type, an allowed local Host/Origin, one allowed operation, UUID-like request ID and bounded brief. No CORS access is granted. Cross-site fetches are rejected. The token stays in React memory; it is not the Anthropic key. The public internet cannot access the loopback binding. Local capability protection is not a replacement for future deployment authentication.

The only allowed operation is `generate-directions`; clients cannot choose model, output limit, upstream address, tools or arbitrary messages. Requests are limited to 24 KB; name to 120 characters, idea to 4,000, and exactly three discovery answers to 1,500 each. Server deadlines default to 60 seconds; browser deadlines to 65 seconds. Disconnects abort the SDK request. Cancellation cannot guarantee that Anthropic stopped billing an in-flight operation.

The provider requests `output_config.format` JSON schema, uses standard service tier (`standard_only`), no tools or prompt caching, and one non-streaming message. Exact array lengths, hexadecimal colours, text limits, unique names and non-identical direction sets are independently validated. The wire schema uses only supported constraints: exact three/four cardinality is described in the schema and enforced locally because Anthropic currently supports array minItems only at 0/1. Refusals, truncation, malformed JSON, excess usage and invalid fields are rejected. Nothing is applied automatically. No failed Live call falls back to Mock.

## Data and storage

Project storage remains schema version 2, with its existing migration/recovery behaviour unchanged. Proposed directions map to existing typed `Source[]`. Keeping them creates an independently identified project and records the operation in its history. The originating session, locks, approvals and handoffs are not mutated. Existing project JSON backups still include the new direction set and full session history. Historical approval is preserved as history; current approval is reset for the new copy.

Successful proposals are transient until **Keep directions**. Leaving/reloading before that discards the review panel; export/keep a project to preserve it. Live usage is authoritative on the server, not imported from browser backups. Existing per-project mock usage records keep their original schema; the new operation's actual token/cost information is shown in the result and stored in the server ledger, not yet linked to project backup metadata. That link is a future stage, not an inferred approval to expand scope.

The server creates `.before-form/usage.json` (ledger schema 1) with restricted file permissions and atomic replacement. It records request IDs, one-way brief fingerprints, timestamps, model, outcomes, token counts when known and estimated cost. It stores no key, prompt, raw provider error or creative response. An exclusive `.lock` prevents multiple backend processes from independently spending the same budget. Corrupt/incompatible ledgers block startup without overwriting original bytes. Failed writes block subsequent generation. Unresolved reservations survive restart and block concurrency until human inspection. No automatic ledger migration/reset is attempted.

After an abnormal shutdown, verify that no backend is running and preserve/inspect the ledger before manually clearing a stale process lock. Never clear usage history just to bypass a spending limit. These are local filesystem controls, not a transactional multi-host billing service. Do not run multiple copies in different directories against one shared provider budget.

## Usage controls and pricing

Defaults from `.env.example`:

| Setting | Default |
| --- | --- |
| Live enabled | false |
| Model | claude-haiku-5-5 |
| Input token reservation / cap | 8,192 |
| Maximum output tokens | 4,096 |
| Total persisted request limit | 1 |
| Persisted estimated spend limit | USD 0.05 |
| Concurrent requests | 1 |
| Requests per minute | 3 |
| Total server deadline | 60 seconds |

The ledger reserves the maximum configured input/output estimate **before** any provider communication, including free token preflight. Pending reservations count toward the budget and concurrency limit; duplicate IDs never call Claude again. Entries are retained rather than evicted to allow duplicate billing. Limits cover all retained ledger entries across restarts (not a daily reset). Raising limits is a server-side human decision.

Token preflight checks the model-specific prompt including system/schema against the input cap minus 1,024 tokens of estimation headroom. It is free according to the official token-counting documentation. Actual input counts may differ; returned usage is also checked. Responses with valid token metadata settle their reservation to observed usage, including invalid/truncated creative output; creative state remains unchanged on those errors. An uncertain message failure/cancellation retains the full reservation, because it may have been billed. Failures proven to occur before message creation release estimated cost but still consume a request slot. A crash leaves its reservation unresolved. Disk failures fail closed.

**Recommended first test: Claude Haiku 5.5 (`claude-haiku-5-5`)**. Official docs checked 17 December 2026 list USD **0.10 input / 0.50 output per million tokens for prompts up to 100,000 tokens**. Above that threshold the listed rates are USD 0.50/2.50; this application limits inputs to at most 32,000 and uses the lower tier. The default maximum reservation is approximately **USD 0.0028672**. Creative quality has not been evaluated live. The configurable alternative, Sonnet 5.5 (`claude-sonnet-5-5`), is listed at USD 2/10 per million input/output tokens. Unknown model IDs are rejected until their capabilities/pricing have been researched and added deliberately.

These are **application estimates in USD**, not Anthropic billing, account credit, tax or exchange-rate calculations. Caps constrain local estimated reservations; they cannot guarantee the provider's actual invoice, account-wide usage or future price changes. Token-count discrepancies and uncertain failed requests are why provider-side spend controls and dashboard review also matter. Pricing is a dated verified snapshot; recheck it before enabling Live. No web search, tool, batch, priority/fast or caching surcharge is intentionally enabled.

Official sources (verified 2026-12-17):

- [Models and exact IDs](https://platform.claude.com/docs/en/models/overview)
- [Pricing and Haiku tiers](https://platform.claude.com/docs/en/about-claude/pricing)
- [Structured output support and JSON Schema limitations](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Token counting and free preflight](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [Official TypeScript SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript)
- [SDK retry/timeout reference](https://github.com/anthropics/anthropic-sdk-typescript)

## Controlled first live test — only after separate human approval

1. Review Stage 4A UI, code, tests and budget behaviour. Obtain explicit approval for **one paid test**. No such approval is implied by this implementation.
2. Recheck official model availability, pricing and provider-side account spending limits. Privately configure the server's `.env`; never send the key in chat or put it in a frontend variable.
3. Keep request limit 1, concurrency 1, small token caps and a small spend limit. Preserve existing ledger entries; review any unresolved reservations. Only then set `BEFORE_FORM_LIVE_ENABLED=true` and restart the backend. No request is sent on startup.
4. Export the sample project as a backup. Open the generation panel and click **Check local server**. Confirm the model and budget. Select **Live — Claude** explicitly.
5. Click **Generate three directions once**. This performs free token preflight and at most one paid message. Do not repeatedly click, refresh or retry on a timeout.
6. Inspect all three validated directions and usage. Compare the server ledger estimate with Anthropic's billing dashboard. Preserve the original and keep proposals as a new project draft if useful. Locks remain application-enforced during later selection/remix.
7. Disable Live again and restart the backend. Stop for human review of quality, cost and reliability before expanding integration.

Do not follow the Live steps during Stage 4A review.

## Verification and limitations

See [verification record](VERIFICATION.md), [browser results](evidence/results.json), [desktop screenshot](evidence/mock-proposals-1440.png) and [mobile screenshot](evidence/mock-proposals-375.png). Browser “Live” success/error checks use intercepted HTTP fixtures, not Anthropic. Automated SDK tests inject a fake transport. No API key or paid request is needed for tests.

Commands: `npm test`, `npm run test:coverage`, `npm run lint`, `npm exec --no -- tsc -b`, `npm run build`, `npm run build-storybook`, final lint, and `node docs/ai-foundation/verify.mjs`. Local HTTP/browser tests need permission to bind loopback ports outside restrictive execution sandboxes. Existing CI runs Node 24, lint/types, all-project coverage and both builds; its configuration was inspected, but no remote CI run was triggered.

Known limits: no real credential, model-access, latency, semantic originality or billing validation; no production authentication/deployment; no streaming; only three-direction generation is live-capable; no automatic recovery of transient unsaved proposals; no account-wide/multi-host spending authority; uncertain charges need human ledger inspection. Two moderate npm advisories in existing dev tooling (`glob`, `minimatch`) remain outside this integration's scope. Existing no-MDX and large Storybook bundle warnings remain non-fatal. Screen-reader/manual assistive-technology validation is not claimed.

## Files

Created: `.env.example`; `server/{config,http,index,ledger,provider}.ts`; `src/website/ai/{protocol,service,DirectionGeneration}.ts[x]`, `ai.css`, `server.test.ts`, `service.test.ts`; this report, verification script/record and screenshot evidence.

Modified for Stage 4A: `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.node.json`, `vite.config.ts`; `src/website/application/{Application.tsx,Application.stories.tsx,store.ts}`; `src/website/fieldnotes-refined/domain.ts` (type-only provider contract extension); `docs/{ROADMAP,PROGRESS}.md` and the Stage 3 report approval notice. No shared components, prior prototype CSS or existing test assertions were removed or rewritten.

日本語: Stage 3の承認を記録して、見た目を保ったままClaude接続の土台を追加したがね。今はMockが初期設定で、実際の通信はまだしていないよ。最初の有料テストの前に、人の確認が必要だよ。

Simple English: Stage 3 is approved. The Claude foundation is ready for review. Mock stays the default. No real API call has been made. Human approval is needed before the first paid test.
