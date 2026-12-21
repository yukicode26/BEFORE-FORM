# Stage 5B — controlled Live refinement completed

**Completed on 20 December 2026:** the separately approved one-request Live test succeeded. Live is disabled, Mock is selected, and the total request cap is now fully consumed at 2/2. [Actual result and saved preview](RESULT.md). The preparation/approval text below is historical; it is not authorization to rerun the test.


Stage 5 Mock mode is human-approved by the Stage 5B instruction on 19 December 2026. The approved UI, project data, previous prototypes and existing security controls are preserved. This preparation does **not** authorize a paid request. Actual Live remains disabled; the real ledger and configuration have not been changed.

日本語: Stage 5のMock承認を記録したで。独立した架空プロジェクトへの追加1回だけを準備しています。実行にはLiveの一時有効化と総リクエスト上限1→2への明示承認が必要です。金額の上限は累計$0.10のままで、実際の通信はまだ行っていません。

Simple English: Mock is approved. One paid refinement is prepared, not executed. Approval must cover temporary Live enablement and changing the lifetime request cap from 1 to 2. The total USD 0.10 budget stays unchanged.

## Exact proposal for approval

| Item | Prepared setting |
| --- | --- |
| Model | Claude Haiku 5.5, exact ID `claude-haiku-5-5`; no silent switch |
| Project | Independent fictional **AFTER HOURS — Stage 5B Live Review**; no change to project7 or other saved projects |
| Operation | `refine-direction`, exactly one paid Messages creation attempt |
| Locks | Colour palette and Typography, preserving complete values and source |
| Requested changes | Art direction, Layout, Motion/interactions only |
| Feedback | Experimental asymmetric layout, immersive botanical imagery and playful user-controlled interactions, retaining readability and reduced-motion alternatives |
| Output language | English; request contains the fictional brief, three discovery answers, bounded current values and constraints |
| Input / output caps | 8,192 / 4,096 tokens; 24 KB request-body limit retained; prepared JSON is 1,960 UTF-8 bytes |
| Timeout / concurrency / retries | 60 seconds / 1 / 0 automatic retries |
| Maximum estimated request cost | **USD 0.0028672**, UI rounds up to USD 0.002868 |
| Already estimated | USD 0.0008841 from the original Stage 4B test |
| Maximum cumulative estimate | **USD 0.0037513**, below the unchanged total USD 0.10 application budget |
| Actual request cap now | 1 used / 1 allowed: another request is blocked |
| Requested authorization | One additional attempt, requiring lifetime cap **1→2** and temporary server Live enablement; no ledger reset |
| After success or failure | Stop without retry, return browser to Mock, disable server Live, preserve all usage records |

[Review the full prepared request](request.json), [read-only preflight evidence](evidence/preflight.json), [synthetic browser rehearsal](evidence/dry-run/result.json).

The request ID in the JSON is a review identifier. The normal UI allocates a new unique ID when the actual attempt starts; the rehearsal verifies all other request fields match exactly. The response must contain only `changes` with exactly artDirection/layout/motion, plus rationale. Extra locked fields, missing fields, invalid values or unexpected model/usage metadata fail validation without applying any changes.

## Price and model verification

Rechecked official Anthropic documentation on 19 December 2026: [model catalogue](https://platform.claude.com/docs/en/models/overview) lists `claude-haiku-5-5`; [pricing](https://platform.claude.com/docs/en/about-claude/pricing) lists USD 0.10 per million input tokens for prompts up to 100,000 tokens and USD 0.50 per million output tokens. Existing application pricing is unchanged.

Conservative estimate: `(8192 × 0.10 + 4096 × 0.50) ÷ 1,000,000 = USD 0.0028672`. This uses the full configured token caps, not a claim about actual token count. The existing server token-count preflight, margin and reservation enforce the bounds before a paid message. This preparation has not called even the provider token-count endpoint. A future authorized attempt includes one existing token-count preflight and at most one paid Messages call, both without automatic retries.

Application estimates are not provider invoices. Unknown timeout/cancellation charges retain the conservative reservation; stopping a request does not guarantee zero provider billing. Account authentication/availability, actual language adherence, creative quality, latency and actual billing remain unverified for this refinement until the separately approved test.

## Prepared verification workflow — execute only after explicit approval

1. Recheck local ledger and model/prices. If counts, reservation state, payload or pricing changed, stop and recalculate; do not silently reuse this approval for a different operation/model.
2. Preserve a project backup and use an independent fictional notebook named **AFTER HOURS — Stage 5B Live Review**. Seed its brief/answers from the prepared JSON; use its exact existing palette/typography values and source. Lock both, save constraints, and establish the fictional baseline. Keep original projects untouched. Test-only baseline approvals are not new approval of real production decisions.
3. Gracefully stop the current localhost backend. After approval only, start it with the same key/ledger, USD 0.10 budget, concurrency 1 and lifetime cap 2. Never start a second backend, change the ledger path, remove a live process lock or clear the ledger. No key is entered in chat, frontend or browser storage.
4. Select Haiku 5.5, check the local status and maximum estimate, then select Live in this one test project. Submit **Propose selected changes** exactly once. No automatic or manual retry, duplicate click, fallback model or mock substitution on failure.
5. Capture request ID, model, mode, timestamps/response duration, schema-validation result, token usage and estimated cost. Confirm the proposal saved separately without changing the current working direction, palette or typography. Save only valid creative output; failed attempts may still retain usage/provenance.
6. Inspect the proposal, leave Art direction unaccepted and accept only **Layout and Motion** in the test notebook. Confirm the actual appended revision ID agrees across provenance, Studio and History; locked values/source and unaccepted art remain exact. Changed choices lose approval. Reload and inspect the same version.
7. Restore the pre-acceptance baseline as a **new** version, keeping the accepted version and original history available. Reload again. Restoration clears approvals and does not erase the proposal or earlier decisions.
8. In a `finally`-style cleanup even on failure, switch the browser to Mock and gracefully restart the backend with Live disabled. The approved lifetime cap can remain 2 with 2/2 attempts consumed; no third call is permitted. Keep `.env` key private and monetary budget unchanged. Preserve usage/reservations even if a response is invalid or unresolved.
9. Ensure the independently saved notebook is discoverable in the human's usual browser on the existing origin. If an isolated test context is used, export a complete backup and append it via Projects → Restore project JSON without overwriting anything. Clearly label genuine Live provenance and report its actual project ID; never leave results only in a test profile.

Possible process-only startup commands **after approval**, not run during this preparation:

```sh
# Stop the existing local backend gracefully first. Keep the same ledger and server-only key.
BEFORE_FORM_LIVE_ENABLED=true BEFORE_FORM_MAX_REQUESTS=2 BEFORE_FORM_BUDGET_USD=0.10 BEFORE_FORM_MAX_CONCURRENT=1 BEFORE_FORM_MODEL=claude-haiku-5-5 npm run dev:server

# After the one attempt, stop that backend gracefully and return to Mock-only operation.
BEFORE_FORM_LIVE_ENABLED=false BEFORE_FORM_MAX_REQUESTS=2 BEFORE_FORM_BUDGET_USD=0.10 BEFORE_FORM_MAX_CONCURRENT=1 npm run dev:server
```

The new cap is a proposed approval item, not an already-authorized setting. Preparation has not modified `.env`, actual limits or server mode. Do not run the old Stage 4B `run-once.mjs`: it generates three directions, not a refinement, and its paid authorization is exhausted.

## Completed preparation checks

- Full existing suite: **269 tests / 44 files passed**, ESLint and TypeScript passed. This is a fresh preparation check. Earlier coverage, both builds and 60-check history browser results are from the completed Stage 5 history fix; they are not claimed as new Stage 5B builds/sweeps. No application/UI source changed here.
- `preflight.mjs` imports only environment-free schemas/pricing, validates the prepared payload, calls local status GET and checks the real ledger hash. It has no provider client, generation POST or settings mutation. It intentionally records Live=false and exhausted 1/1 as approval blockers.
- `dry-run.mjs` creates a new isolated Chromium context, matches the UI payload to the prepared request apart from its generated unique ID, intercepts all AI routes and returns a synthetic Live-protocol fixture exactly once. It verifies subset acceptance, locks/source, unaccepted art, unchanged previous versions, reload, restoration and final browser Mock selection. Its fake ready/cap-2 status does not enable the actual backend or raise real limits. It makes **zero provider requests** and leaves real ledger bytes unchanged.
- Existing SDK has `maxRetries: 0`, logging off, fixed official URL and standard-only service tier. No dependencies or shared components modified. Last credential scan confirms ignored 0600 environment, no exposed build credentials, private files denied and real Live disabled.
- No personal browser profile, localStorage, project7, real project approval, real usage ledger or actual server configuration was changed in preparation. There is no paid execution runner in this folder; the scripts cannot intentionally call the provider. No Stage 6, commit, push or deployment.

Safe preparation commands:

```sh
node docs/live-refinement/preflight.mjs
node docs/live-refinement/dry-run.mjs
```

These commands are **not** a paid-test execution procedure. Logs: `/private/tmp/before-form-5b-preparation-tests.log`, `/private/tmp/before-form-5b-dry-run.log`. Initial session start unrecorded; fresh test start 09:28:13 AEDT, 19 December 2026. No failed preparation checks. Final readiness remains **awaiting explicit human approval**, not Live-ready.
