# Stage 4C — Live Creative Generation and UX

Stage 4B and its successful single live test were approved by the human creative director in the Stage 4C instruction on 18 December 2026. Stage 4B generated three validated directions with Haiku 5.5: 816 input / 1,605 output tokens, estimated USD 0.0008841, 12.388 seconds end-to-end. Those results are historical evidence, not new Stage 4C API usage.

**Stage 4C is implemented for human review. No additional paid request, budget increase, commit, push or deployment was performed. Live remains disabled; Mock is the initial mode. Stage 5 partial AI regeneration was not implemented.**

## Verified ordinary-browser navigation fix

The subsequent investigation inspected the human's actual Google Chrome window using native accessibility/UI controls. The review URL was displaying **ERR_CONNECTION_REFUSED**: port 5174 was not serving the preview. Vite was restarted on the existing 127.0.0.1:5174 origin. Reload then restored the existing saved response successfully; localStorage and JSON restoration were not corrupt and were not cleared.

A separate concrete navigation defect was found: the persistent workspace's wordmark linked to the old Stage 2 `fieldnotes-refined` route. It now links to the application Projects screen, while older prototypes keep their default wordmark destination. Each saved-result project row now lists its three direction names and a **Compare saved directions** action that opens/focuses the latest successful saved set. Legacy saved direction sets get the same direct comparison action. The Projects screen displays its actual browser origin; no cross-origin storage migration or reset occurs.

Review routing now prioritizes an explicit review command over old prototype/library query flags. On successful restoration it consumes the one-shot review flag and stores a canonical same-origin project/proposals URL. Loading/safe-storage gates are retained; failed restoration does not consume the command prematurely. Projects navigation has its own URL, so reload does not force the old review command again. Missing project IDs on another origin show an actionable message rather than erasing any data.

**Verified in the human's usual Chrome:** original error → normal app restored → Projects with the same seven notebooks → compare the recorded review → all three real names → inspect Night Shift Market → reload and restore all three → wordmark returns to Projects → reopen comparison. The recorded project retained six creative versions and its locked palette/current values; no apply, generate, delete or reset action was performed. The final Chrome tab was left on the three-proposal comparison screen.

Access directly: `http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects` → **AFTER HOURS — Claude live review → Compare saved directions**. No special review/import URL or new generation is required for the already-saved project. The dev server must remain running; if stopped, run `npm run dev -- --host 127.0.0.1` from this repository. No paid AI request is needed to view stored data.

## Open the saved real result in your own browser

Use `http://127.0.0.1:5174/?concept=fieldnotes-app&review=stage4b` (or keep `localhost:5174` if that is your existing project origin). This is the normal Vite application, not a Storybook/test-only route. The explicit review link appends the recorded Stage 4B result to the current browser's library as **AFTER HOURS — Claude live review**, with its real timestamps/model/token metadata, and opens the saved proposal comparison immediately. It does not call an AI provider or apply a proposal to the working direction. Reopening selects the existing record instead of adding duplicates.

The normal app also has a visible **Open saved Claude directions** button above the workspace and library. Existing projects are unchanged and remain under **Projects**. No import-file step is required. Inspect a direction, compare it with the retained current draft, then optionally confirm **Apply selected proposal → Apply unlocked elements**. Mock remains the next operation's default; a saved record separately says Live. Old `?concept=fieldnotes-refined` is deliberately still the approved Stage 2 prototype; use `fieldnotes-app` for Stage 4C.

Browser storage is scoped to host/port: localhost and 127.0.0.1 have separate libraries. Keep your existing host to see the same saved projects. A remote browser-control host was unavailable during the follow-up; the human's actual tab was not read or modified by automation. The current normal preview's HTML/application/recorded-review module returned HTTP 200 and contained the new entry point. Unit and interaction checks verify append-only preservation, correct real proposal names, Mock default, inspection and idempotent reopening.

## Preview and review

http://127.0.0.1:5174/?concept=fieldnotes-app

1. Create/open a notebook. AFTER HOURS supplies fictional discovery data.
2. Open **Generate three creative directions**. Haiku and Mock are initial defaults.
3. Generate in **Mock** to test the flow without a model call. Three proposals appear immediately, the result heading receives focus, and a set is automatically saved independently of the working direction.
4. Choose **Inspect [name]** to compare all five elements against the working direction. Locks are explicitly marked as preserved.
5. **Apply selected proposal** opens a confirmation. **Apply unlocked elements** uses the existing Remix domain logic: exact locked values/provenance and unchanged approvals survive; changed unlocked values lose approval and need fresh human review. All-locked/no-difference proposals cannot apply. Pending brief/note edits must be saved/discarded first.
6. Reload or switch projects: saved proposals remain available at the top of the workspace in **Saved generation** and **Generation history**. Project rows show saved-set counts. A set can optionally be copied to another notebook; this is no longer required to retain results.
7. **Check local server** displays actual server usage without contacting Anthropic. Current real usage remains 1/1 requests; extra Live generation is unavailable even though some estimated dollar budget remains.

Mode in the generation controls means **the next operation's mode**. Each saved record separately identifies **its own Mock/Live provenance**, model, project, date, status, and known tokens/cost. A saved Live response stays labelled Live when the next operation is Mock. Workspace metadata no longer incorrectly calls all working directions “Mock AI / No API.” The approved Stage 2 prototype's default labels, CSS and type scale are unchanged.

For the previously exported real Stage 4B data, import [the original project backup](../first-live-test/evidence/project-backup.json) through **Projects → Restore project JSON**. The three saved directions now open in the proposal area automatically rather than being hidden behind the old Studio preview. That old backup did not store generation metadata, so it is honestly labelled **Legacy saved directions — metadata not recorded**. It remains usable in Remix; no Live provenance or token counts are invented. New records support direct application in the new comparison view. [Stage 4B proof](../first-live-test/RESULT.md) establishes the actual origin of that particular legacy backup.

Storybook: **BEFORE FORM → Live Creative Generation** documents ready/cancellation, a saved real-response fixture, explicit application and failed/interrupted history. These replay the fictional Stage 4B fixture without new model calls.

## UX and domain changes

The generation panel remains within Fieldnotes' existing visual vocabulary: sans-serif headings/body, small decorative monospace labels, approved colours, straight borders and readable descriptions. Public Button, Select and Dialog primitives are reused; their Storybook MCP Docs were consulted. No shared component, font dependency or new package was added.

New `generation.ts` separates lifecycle validation and application from presentation. A saved attempt is appended before generation; Live will not start if local persistence cannot save its attempt. Success stores only validated `Source[]`, then opens/focuses the comparison area. Failure/cancellation retains old proposals and creative data. Completed records cannot be overwritten. Pending records found after reload become **interrupted**, with a warning to inspect billing/usage, without retrying. This recovery is idempotent under React StrictMode.

Ready, generating, success, cancelled, failed, budget-exceeded, API-unavailable and interrupted states have readable status messages. No fake percentages or automatic retries. A synchronous guard and disabled controls prevent duplicate submission. Cancellation aborts the browser/server request but does not promise that provider billing stopped.

Applying a proposal adds a normal Remix revision and a generation application reference; creative history can restore the earlier snapshot. The working source set updates for subsequent manual Remix, while all previous generated sets and the initial source set remain separately stored. The locked dropdown shows its real retained source even when that source is outside the new set. Handoff continues to require approval of the exact current values and saved context.

## Persistence and provenance

The established project/library/backup root schema remains **2**, preserving existing imports, migration checks and previous tests. An additive optional **`generationData` schema 1** contains:

- `originalDirections`: preserved source set before this feature first recorded an attempt.
- `records`: request ID, associated project ID/name, brief snapshot, selected model, Mock/Live mode, started/finished timestamps, lifecycle status, independently stored directions, optional actual usage, and safe feedback text.
- `applications`: generation/direction IDs, creative revision ID and timestamp.

Old schema-2 projects without this namespace load unchanged and without fabricated provenance. An unknown extension version or invalid metadata rejects the file safely; the original storage is preserved under the existing recovery workflow. Project duplication/import keeps historical origin IDs as provenance rather than falsely rewriting them to the new copy. Project JSON export includes complete generation records. Existing 5 MB storage and record-count limits still apply and produce the established unsaved/export feedback.

Live metadata imported from JSON is portable user-supplied history, not a cryptographic provider attestation. The server ledger is authoritative for this local backend's request/cost enforcement. Failed responses contain no invalid creative directions; token usage is null when the client did not receive it. Known server usage, including observed usage for invalid/truncated responses, remains in the ledger.

## Models, limits and prices

Verified against official Anthropic documentation on **18 December 2026**. All three IDs are currently listed; all support the Messages API and structured JSON outputs, with listed 1M context / 128K output capacity. Their live account-specific availability is not tested in Stage 4C. Opus has always-on adaptive thinking; other models list adaptive thinking. Output reservations include provider-counted reasoning output; thinking mode is not exposed as a client option.

| Model ID | Input / output USD per million tokens | Estimate at current 8,192 / 4,096 caps |
| --- | --- | --- |
| `claude-haiku-5-5` | 0.10 / 0.50 (inputs ≤100K) | USD 0.0028672, rounded conservatively to 0.002868 |
| `claude-sonnet-5-5` | 2 / 10 | USD 0.057344 |
| `claude-opus-5-5` | 4 / 20 | USD 0.114688 |

The public credential-free `models.ts` catalogue provides names, short descriptions, verified prices and limits. The backend owns the allowlist and validates the request's optional model. Old model-less requests retain their explicit server-configured model for interface compatibility; the new UI always sends the selected model. Unknown IDs/overrides are rejected. Returned model identity is checked at provider and browser boundaries. There is no model substitution/fallback.

Each model has a conservative application policy cap: Haiku 8,192/4,096, Sonnet 12,288/6,144, Opus 16,384/8,192. **Effective limits are the minimum of that policy and existing server configuration**, so current server caps stay 8,192/4,096 for all three; no configured cap was raised. These are application policies, not claims about the providers' maximum capacity. Haiku cannot enter its more expensive >100K input tier through this endpoint. The server status supplies effective caps/cost estimates, and the UI marks estimates as defaults until the server is checked.

The persisted budget remains **USD 0.10**, request limit **1**, concurrency **1**, automatic SDK retries **0**. Stage 4B's one request remains consumed. Opus also exceeds the current remaining dollar budget at full caps. Model-specific maximum cost is reserved before communication; concurrency reservations and request limits remain enforced. Usage settlement now uses the entry's reserved model price rather than a process-wide model setting.

Usage panel: live request count/limit, known input/output tokens, estimated spending and remaining application-side budget. Estimates/reservations are not actual provider invoices, tax or account-wide billing. Unknown failed/cancelled usage retains the conservative reservation. No limits or ledger entries are automatically reset, evicted or increased.

Official references:

- [Model IDs, capacities and thinking capabilities](https://platform.claude.com/docs/en/models/overview)
- [Official pricing and Haiku tiers](https://platform.claude.com/docs/en/about-claude/pricing)
- [Structured output availability and constraints](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)

## Security and local operation

Server-only key handling, fixed official upstream URL, localhost binding, Host/Origin/capability checks, body/operation validation, timeouts, no SDK logging and no automatic paid retries remain. No automatic AI or status request on load/navigation; status checks require a click. Backend restarted with **Live explicitly false**. `.env` and the existing usage ledger are untouched by Stage 4C. No real Anthropic operation was made. New tests use isolated memory/disk ledgers and intercepted/mock transports, never the real key.

Start locally with `npm run dev` and `npm run dev:server`, leaving Live disabled. Existing consumed request limit must not be changed or bypassed during this review. No unauthenticated paid endpoint is exposed publicly. This is still a local development backend, not a production authenticated service.

## Verification

Fresh baseline: 204 existing tests, lint and TypeScript passed before implementation. [Verification report](VERIFICATION.md) separates final local results, browser fixture results and remaining unverified items. [Desktop](evidence/saved-proposals-1440.png) · [Mobile comparison](evidence/proposal-comparison-375.png).

Screenshots replay the real Stage 4B directions through intercepted test responses. They are not evidence of a new Live generation. Their test status/usage counters belong to fixtures; the actual local ledger is compared byte-for-byte before/after and remains unchanged. The verifier cycles through independent mocked server conditions to test success, failure and exhausted limits without changing real budgets.

## Files

Created: `src/website/ai/models.ts`, `generation.ts`, `generation.test.ts`, `generation.fixtures.ts`, `DirectionGeneration.stories.tsx`; `docs/live-generation/` report, verification, preservation manifest, script and evidence.

Modified: `src/website/ai/{DirectionGeneration.tsx,ai.css,protocol.ts,service.ts,server.test.ts,service.test.ts}`; `src/website/application/{Application.tsx,model.ts,schema.ts,store.ts}`; `src/website/fieldnotes-refined/FieldnotesRefined.tsx` (optional app-only labels and accurate locked-source fallback); `server/{config,http,ledger,provider}.ts`; project roadmap/progress and Stage 4B approval/result banner. Existing test assertions retained; additional assertions/cases were appended. No shared design-system source or approved prototype CSS changed.

## Remaining limitations and next gate

No new real API test, Sonnet/Opus live comparison or account-specific model-access check. No streaming, AI partial regeneration, automatic retry, database/authentication or production deployment. Imported old data may lack provenance. A crash or cancellation may still be billed; unresolved ledger state requires human inspection. Storage failure retains in-memory results and exposes export/recovery feedback rather than guaranteeing disk persistence. Fonts named in proposals are suggestions, not downloaded typefaces. Semantic quality and human visual acceptance remain review tasks. Existing dev-tool audit findings and Storybook bundle/no-MDX warnings from Stage 4A remain; no broad dependency maintenance was performed.

Stop for human review. Stage 5, any further paid request, budget changes, commit, push or deployment need separate explicit approval.

日本語: 生成案をすぐ比較でき、再読み込み後も履歴から見つけられるようにしたがね。作業中の案は、明示的に適用するまで変わらないよ。ロックも保ったままで、追加の有料通信はしていないよ。

Simple English: New proposals appear at once and stay in saved history. The working direction changes only after you explicitly apply a proposal. Locks stay exact. No additional paid request was made.
