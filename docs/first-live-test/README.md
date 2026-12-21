> **Historical preparation instructions.** The approved single live test has now succeeded, and Live is disabled again. Read the [actual result](RESULT.md). Do not repeat the test or reset usage without new human approval. Pending statements below describe the earlier preparation checkpoint.

# Stage 4B — controlled first live test

Stage 4A was approved by the human creative director in the Stage 4B instruction on 18 December 2026 (Australia/Melbourne). Preparation is authorized. The first paid request is **not yet authorized or executed**. The human must privately configure the key and explicitly initiate/approve the one request. Do not proceed to Stage 4C or commit, push or deploy.

## Prepared configuration

The previously absent `.env` was created with exclusive-create protection and mode 0600. It contains a placeholder key and **Live disabled**, not a real credential. `.env.example` remains unchanged. Git ignore checks confirm `.env`, `.env.local` and `.before-form/usage.json` are excluded; no environment file is tracked. There was no persisted usage ledger at preparation time. Do not clear an existing ledger if one appears later.

```dotenv
ANTHROPIC_API_KEY=placeholder-only
BEFORE_FORM_LIVE_ENABLED=false
BEFORE_FORM_MODEL=claude-haiku-5-5
BEFORE_FORM_PORT=8787
BEFORE_FORM_MAX_INPUT_TOKENS=8192
BEFORE_FORM_MAX_OUTPUT_TOKENS=4096
BEFORE_FORM_MAX_REQUESTS=1
BEFORE_FORM_BUDGET_USD=0.10
BEFORE_FORM_MAX_CONCURRENT=1
BEFORE_FORM_REQUESTS_PER_MINUTE=3
BEFORE_FORM_TIMEOUT_MS=60000
```

Mock remains the browser's default, regardless of server readiness. SDK automatic retries remain **0**. Maximum concurrent Live operations remain **1**; overlap is rejected, not queued. The persisted request limit of **1** rejects a second attempt, including after restart. Even a failed free preflight consumes that request slot; never raise limits/retry without human review. Backend binding remains 127.0.0.1 only.

## Maximum estimated cost before execution

Official model ID and rates were rechecked on 18 December 2026:

- [Model catalogue](https://platform.claude.com/docs/en/models/overview): `claude-haiku-5-5`.
- [Official pricing](https://platform.claude.com/docs/en/about-claude/pricing): USD 0.10 input / 0.50 output per million tokens for prompts up to 100,000 tokens. This test is far below the threshold.

```text
Input reservation:   8,192 × $0.10 / 1,000,000 = $0.0008192
Output reservation:  4,096 × $0.50 / 1,000,000 = $0.0020480
Maximum estimate:                              $0.0028672 USD
Conservative rounded display:                  $0.002868 USD
Total application-side test budget:             $0.10 USD
Paid requests permitted:                       1
```

The existing provider first counts the prompt (free preflight), including system instructions/schema. It rejects a count above 7,168, leaving 1,024 tokens of headroom within the 8,192 input reservation. Output is capped at 4,096, including any provider-counted reasoning output. Maximum cost is reserved before upstream communication. Valid observed usage settles the reservation; uncertain failures keep the maximum estimate. No caching/tools/fast service tier is requested. Application estimates are not a guarantee of provider billing, tax, future pricing or account-wide usage. Existing provider-side spending controls should also be reviewed.

## Human-only key entry — no paid request

1. Open a terminal at the repository:

   ```sh
   cd /path/to/BEFORE-FORM
   nano .env
   ```

2. Replace only `placeholder-only` on the `ANTHROPIC_API_KEY` line with your real Anthropic API key. Enter the key **inside the editor**, not in a shell command. Leave `BEFORE_FORM_LIVE_ENABLED=false`. Save with Control+O, Enter; close with Control+X.
3. Do not send the key in chat, screenshots or a pasted terminal log. Do not use `cat .env`, print environment variables, add a `VITE_` prefix, or put the key in browser storage. The server reads `.env`; the frontend does not.
4. Existing exported shell variables override Node's environment file. Use a fresh terminal with no BEFORE_FORM/ANTHROPIC settings, or clear conflicting variables without printing their values. Any already-running backend must be stopped/restarted after configuration changes.
5. Tell the assistant only **“The key is configured; do not send a request yet”**, or explicitly approve **one paid request**. Neither key entry nor a server restart alone is approval to send it.

No authentication check or model-list call is made as part of this preparation. A local readiness flag checks configuration presence only; it does not prove that the credential is valid.

## Manual initiation — only when you choose to approve the paid test

1. Before enabling Live, export any project you want to preserve. Use a fresh **AFTER HOURS sample** notebook. It is fictional plant-shop data, with three completed discovery answers; do not replace it with personal/client data. Keep the original notebook as the comparison baseline.
2. Decide whether to initiate the request yourself or explicitly authorize the assistant to initiate **one**. For assistant initiation, send clear approval after key setup and wait for the assistant's non-paid readiness/usage check. Do not also click Generate yourself.
3. For human initiation, edit `.env` in the editor, change only `BEFORE_FORM_LIVE_ENABLED=true`, and restart the backend. In its terminal press Control+C, then run `npm run dev:server`. If an assistant-owned terminal is still serving port 8787, ask the assistant to restart it; do not start a second backend or delete a lock file.
4. Start Vite in another terminal if needed: `npm run dev`. Open http://127.0.0.1:5174/?concept=fieldnotes-app and open/create the sample notebook.
5. Open **Generate three creative directions**. Click **Check local server** (local configuration only; no Anthropic operation). Verify `claude-haiku-5-5`, USD 0.10 budget, **0/1 requests**, and no unresolved reservation. A nonzero count or unexpected model/budget is a stop condition; do not reset usage to bypass it.
6. Select **Live — Claude**. For timing, open browser Developer Tools → Network, clear the list, and leave the timing column visible. No credentials are in the browser's request to `/api/ai/generate`; still avoid sharing headers/capability tokens.
7. Click **Generate three directions exactly once**. That click is the explicit human initiation of the one paid operation. Do not click the separate simulated Regenerate button. Do not submit from another tab.
8. Wait for completion. On success, verify all three named proposals and complete palettes/type/art/layout/motion fields. Record the visible input/output token counts, USD estimate and the `/api/ai/generate` network duration (end-to-end, including token preflight). Browser duration is not provider-only latency. No retry on failure, timeout, cancellation or truncation; a charge may still have occurred.
9. Only valid proposals can be kept. **Keep directions as a new project draft** preserves them as an independent project. Compare the original project's exact current decisions, locks, approvals, version history and handoffs against the pre-test backup; it must remain unchanged. No proposal is a human approval. Invalid responses never update creative data and never fall back to Mock.
10. After the attempt, set the panel to **Mock**, set `BEFORE_FORM_LIVE_ENABLED=false` in `.env`, and restart the backend. Recheck local status. Do not initiate a second paid request. Keep the usage ledger, result/backup and any failure evidence for review.

## Outcome record (pending)

- Upstream connectivity and authentication: not tested.
- Three valid structured proposals and correct rendering: mocked evidence only; live result pending.
- Input/output usage, observed estimated cost and request duration: not measured live.
- Original project preservation: mocked automated tests previously passed; live comparison pending.
- Return to Mock after live attempt: pending; current preparation is already Mock/default, Live disabled.
- No actual credential requested/read aloud, no real Anthropic requests, no paid requests made in preparation.

Only configuration and project documentation changed. Approved design, provider implementation, UI, prototypes and all existing tests are preserved. Stage 4A's full verification remains historical; preparation reruns only relevant mocked Node tests, TypeScript and ESLint. No fresh UI/build/coverage sweep is claimed for this configuration/documentation-only step.

日本語: キーは自分のパソコンの `.env` に、エディターで入れてちょうだいね。チャットには送らんでね。有料テストはまだしていないよ。人が1回の実行を承認するか、自分で生成ボタンを押すまで待つがね。

Simple English: Enter the key privately in the local .env editor. Do not share it in chat. No paid request has been made. We will wait for your approval or your one manual Generate click.

Preparation checks: 118 mocked logic tests / 5 files passed, TypeScript and ESLint passed. Private environment permissions verified as 0600; diff whitespace check passed. Local UI/backend connectivity verified without Anthropic traffic. The previously running USD 0.05 backend was restarted to apply USD 0.10, still Live disabled and 0/1 requests. Full builds, coverage and responsive tests were not repeated because no application source changed.
