> **Stage 4B approved:** Human approval received in the Stage 4C instruction on 18 December 2026. These live measurements remain the only paid request. Current proposal UX and review status: [Stage 4C](../live-generation/README.md).

# Stage 4B — first live result

**Successful; stopped for human review.** The human explicitly approved one paid Claude request in this conversation. Exactly one live generation workflow was submitted using fictional AFTER HOURS sample data and `claude-haiku-5-5`. No retry or additional paid request was made.

| Measurement | Observed result |
| --- | --- |
| Local + upstream connectivity/authentication | Passed; valid response returned through the existing backend, HTTP 200 |
| Structured output | Passed server and browser validation; exactly three complete directions |
| Input tokens | 816 |
| Output tokens | 1,605 |
| Estimated application cost | USD 0.0008841 |
| Maximum pre-approved request estimate | USD 0.0028672 |
| Application-side test budget | USD 0.10 |
| Response time | 12,388 ms (12.388 seconds) |
| Usage ledger | One entry, success; request limit consumed: 1/1 |
| Original sample project | Exact before/after equality, including locks, approvals, history and handoffs |
| Valid result storage | Separate project copy plus project JSON backup; original unchanged |
| Final browser mode | Mock |
| Final backend readiness | Live disabled; status HTTP 200, mode mock |

The measured duration starts immediately before the UI Generate click and ends when the local response body finishes. It includes UI/network overhead, free token preflight and message generation, not provider-only latency. The local usage ledger matches the returned token counts and estimate. The estimate is based on the configured documented rates; Anthropic's final billing dashboard/invoice was not inspected.

Generated directions:

1. **Lamplight Greenhouse** — warm after-dark conservatory atmosphere, amber light and botanical photography.
2. **Field Notes Studio** — friendly editorial plant-care guidance, paper-like surfaces and hand annotations.
3. **Night Shift Market** — bold late-night street identity, saturated graphic colours and community energy.

All proposals rendered their concept/rationale, four hex colours, typography names, art direction, layout and motion/interaction descriptions in the existing UI. Screenshots at 1440 px and 375 px were visually inspected. No new font was downloaded or application design changed. The narrow screenshot has a single-column proposal layout. This is one Chromium live smoke test; no new full five-width/three-engine accessibility sweep is claimed. Stage 4A's broader automated evidence remains historical. Semantic quality, feasibility and final creative approval remain with the human.

## Evidence

- [Machine-readable result](evidence/result.json)
- [Validated real directions and usage](evidence/validated-directions.json)
- [Complete saved project backup](evidence/project-backup.json)
- [Desktop screenshot](evidence/live-result-1440.png)
- [Mobile screenshot](evidence/live-result-375.png)

The test used a fresh isolated browser context, so it did not read or alter personal projects in the human's browser. The generated copy was saved within that context, then exported before the context was closed. To inspect it in your own browser, use **Restore project JSON** on the [local project library](http://127.0.0.1:5174/?concept=fieldnotes-app) and select `evidence/project-backup.json`. Import creates an independent project. Do not generate again; the one-request limit remains consumed. Screenshots show the real proposals before saving; the saved workspace deliberately retains the original current design and locks until a human uses Remix to select changes.

## Shutdown and safety

The `.env` file was never enabled: Live was enabled only on the temporary server process via `BEFORE_FORM_LIVE_ENABLED=true`. That process was terminated immediately after the test; the ordinary backend was restarted from `.env` with Live disabled. The browser was explicitly returned to Mock. A subsequent local status read confirmed `ready=false`, mode `mock`, budget USD 0.10, usage USD 0.0008841 and 1/1 requests. That status read did not contact Anthropic.

The key was read only by server configuration; it was never printed, logged, included in browser code, prompts, screenshots, generated output or report files. `.env` remains Git-ignored with mode 0600. The usage ledger remains in ignored `.before-form/` and was not reset. The official SDK automatic retry setting remains 0 and concurrent Live requests remain limited to 1.

Execution timestamps: 18 December 2026, 08:23:09–08:23:23 AEDT (17 December 21:23:09–21:23:23 UTC). Final disabled status was checked after the backend restart. No application/shared component source changes, dependency installations, commit, push, deployment or Stage 4C work occurred. A dedicated one-submission evidence script, evidence files and project documentation were added/updated. **Do not rerun `run-once.mjs` without separate new human approval**, and do not reset the ledger to bypass its limit.

日本語: 最初の実通信は1回で成功したがね。3案が検証を通って表示され、元のプロジェクトも変わっていないよ。見積費用は$0.0008841、応答時間は約12.39秒。Liveを無効に戻して、ここで人のレビューを待つね。

Simple English: The single live test passed. Three valid directions rendered, and the original project stayed unchanged. Estimated cost was USD 0.0008841; response time was about 12.39 seconds. Live is disabled again. We are waiting for human review.
