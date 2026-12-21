# Stage 4D — AI integration verification

Stage 4C was approved by the human creative director in the Stage 4D instruction on 18 December 2026. Stage 4D is complete for human review; Stage 5 is not authorized. Work started at 23:12:51 AEDT, fresh baseline completed at 23:13:26, and final verification completed around 23:30 AEDT.

日本語: Stage 4 の機能と安全性を検証したで。見た目と保存データはそのままで、有料通信は追加していません。開発ツールの警告が2件残っとるので、下に記録しています。

Simple English: Stage 4 is checked and ready for review. The design and saved projects are preserved. No paid request was made. Two development dependency warnings remain.

Preview: <http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects>. Keep the same browser and origin used for existing notebooks. On Projects, choose **Compare saved directions** on the recorded Claude project, then inspect any of the three proposals. If that origin has not previously imported the fictional recording, the existing **Open saved Claude directions** action appends the validated Stage 4B recording once; it does not call Claude or replace projects. Comparison is separate from the current working direction; applying a proposal requires confirmation.

## Stage 4A–4C requirements checklist

| Requirement | Status and evidence |
| --- | --- |
| Mock / Live modes | Implemented. Mock default, explicit generation only, Live disabled in real server; failures never substitute Mock. |
| Model selection | Implemented closed server allowlist for Haiku, Sonnet and Opus 5.5, per-model token policy and cost validation; no silent model switch. Unsupported IDs rejected. |
| Creative generation | Implemented official SDK, bounded brief/discovery input, structured output and local validation of three distinct complete proposals. Saved real Stage 4B fixture reused without another call. |
| Compare / inspect / apply | Implemented Projects entry, immediate successful results, per-project saved generation selector, side-by-side details, explicit confirmation before application. |
| Creative Lock | Implemented domain enforcement of exact values and source provenance; unchanged locked approvals persist, changed unlocked elements require approval again. |
| History / provenance | Implemented project identity, Mock/Live, model, timestamp, success/failure, proposals and available token/cost metadata; reload, restore and JSON backups covered. Legacy data does not receive invented provenance. |
| Usage / estimated cost | Implemented server token counts, backend price calculation, request total and remaining budget; provider billing remains authoritative. |
| Server limits | Implemented durable reservations, request/rate/concurrency caps, duplicate prevention, process lock, conservative uncertain-charge handling, zero automatic SDK retries. |

No additional Stage 4 product feature was missing. The audit found security and reliability boundary gaps below and resolved them without changing UI source, fonts, shared components or previous prototypes.

## Findings and fixes

| Finding | Resolution / verification |
| --- | --- |
| Vite denied `.env` but served private usage JSON and server TypeScript over HTTP | Extended `server.fs.deny` while preserving environment/certificate/Git exclusions. Seven private-file URL variants now return 403. No response body or credential was printed. |
| HTTP success accounting preceded final response validation | Validate complete proposals first; invalid results are failed, while known billed tokens are retained. Validate model identity and bounded token counts; recompute cost server-side instead of trusting provider estimates. |
| Capability validation checked string length instead of valid hex bytes | Require exactly 64 lowercase hex characters before constant-time comparison. Invalid ASCII and multibyte credentials return 403 without provider work. |
| Stored ledger token fields were insufficiently checked | Reject negative, noninteger or nonnumeric token counts and invalid timestamps; fail closed without overwriting corrupt data. |
| Compatible dependency patches available | Updated minimatch 11.0.9 → 11.0.18 and nonrecursive-glob-match 1.1.0 → 1.1.9 using `npm audit fix --ignore-scripts`, without force, direct dependencies or major upgrades. |

Backend startup encountered an old process lock. After checking there was no owning process or file owner, archived that orphan lock under an ignored unique filename. The usage ledger was byte-for-byte unchanged before and after. No automatic stale-lock bypass was introduced.

## Security and cost audit

- Actual `.env` is Git-ignored and mode 0600. The key is read exclusively on the server; SDK logging is off. Exact-secret scanning covered 363 local source, server, documentation, export, build, Storybook and verification-log artifacts, with zero matches. The status response was checked separately without printing its capability or credential. This does not claim inspection of external/provider/system logs.
- Backend and Vite listeners are `127.0.0.1:8787` and `127.0.0.1:5174`. Strict Host/Origin/fetch-site checks, a process-local capability header, JSON-only 24 KB requests and a closed operation/model schema protect the local workflow. This is not a public authenticated service; do not publish it or use a public tunnel.
- Server reserves maximum possible spend before provider work. An HTTP test with concurrency two and insufficient funds proves the second request cannot bypass the budget; test settings are isolated in memory and do not change the actual configuration. Duplicate in-flight IDs are rejected before a second provider invocation.
- SDK retries remain zero. Both token-preflight failure and message-operation failure are tested without network. Timeout/disconnect retains a conservative reservation when billing is uncertain. Cancellation may still incur provider charges.
- Actual environment and ledger remain: Live=false, budget **USD 0.10**, concurrency **1**, total request cap **1**, used requests **1/1**, historical tokens **816 input / 1,605 output**, estimated usage **USD 0.0008841**, remaining estimated budget **USD 0.0991159**. The exhausted request cap still blocks further requests, regardless of remaining money. No limit was reset or raised. Ledger SHA-256 matches the pre-audit snapshot.
- Model prices were rechecked against [official Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing). Existing application estimates are unchanged; these are application estimates, not a billing guarantee or provider invoice. No new model availability/live billing test was performed.

## Reliability coverage

| Scenario | Verification |
| --- | --- |
| Success / structured output | Saved real fixture plus injected provider, schema and HTTP tests, all three browser engines render three proposals. |
| Invalid / incomplete / truncated output | Provider/schema/HTTP tests reject results, sanitize errors and account for known usage; no proposal overwrite. |
| Authentication / rate limit / network | Safe-error tests cover 401, 403, 429 and unknown connection errors; browser fixtures cover failure states and retained data. No real invalid-key request. |
| Timeouts / cancellation | Actual local HTTP deadline and disconnect tests abort an injected provider; browser Cancel tested; uncertain spending retained. |
| Budget / rate / request exhaustion | Ledger tests and HTTP concurrent-reservation tests; browser budget/request-cap states. |
| Duplicate submissions | Disabled pending UI, duplicate in-flight HTTP IDs and duplicate ledger records tested. |
| Backend unavailable | Intercepted 503 browser workflow displays unavailable state and preserves projects. |
| Unsupported model | Request schema rejects unlisted IDs/extra controls; allowed models route exactly; over-budget Opus is rejected. |
| Persistence / locks / approvals / handoff | Full isolated project creation → brief → discovery → generate → compare → inspect → apply unlocked → reload → restore → approve → handoff → export/import on all engines. Original project remains unchanged by backup import. |

See [verification results](VERIFICATION.md), [generation evidence](evidence/generation/results.json), [full journey evidence](evidence/workflow/results.json), [security evidence](evidence/security.json), and [private URL checks](evidence/private-http.json).

## Dependency warnings and limitations

Full audit still reports **two moderate development dependency entries**, `glob@13.0.7` and its nested `minimatch@10.2.6`, through Storybook's docgen plugin. Production-only audit reports **zero vulnerabilities**. `npm audit` exits 1 for the full audit as expected; it is not a passing security check. [Full report](evidence/dependency-audit.json), [production report](evidence/production-dependency-audit.json).

The glob advisories identify 14.0.6 as patched: [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g). Moving this transitive chain across major versions requires upstream compatibility work; no forced override was added during this bounded verification task. The root minimatch advisory is addressed by the compatible patch: [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w).

Other limits: no new paid request, live Sonnet/Opus validation, invoice reconciliation, public deployment/authentication, manual screen-reader review or multi-host database enforcement. Browser tests use isolated profiles, not the human's saved localStorage; no user profile was cleared or reset. Axe checks do not establish complete accessibility conformance. Existing missing-MDX and Storybook chunk-size warnings remain nonblocking. The current stopped-process-lock recovery was manual, not a production recovery feature.

## Files changed in this stage

- Modified: `server/http.ts`, `server/ledger.ts`, `vite.config.ts`, `package-lock.json`, `docs/PROGRESS.md`, `docs/ROADMAP.md`.
- Added: `src/website/ai/securityReliability.test.ts`; this report, `VERIFICATION.md`, `preservation.json`, `verify-generation.mjs`, `verify-workflow.mjs`, `security-scan.mjs`, and evidence JSON/screenshots under `docs/ai-verification/`.
- Earlier-stage uncommitted files remain in place. This list describes Stage 4D only, not the full Git diff against the initial commit. No shared component or UI source changes.

Desktop: [proposal comparison](evidence/generation/proposal-comparison-1440.png), [Projects](evidence/workflow/projects-1440.png). Mobile: [proposal comparison](evidence/generation/proposal-comparison-375.png), [Projects](evidence/workflow/projects-375.png). Approved handoff: [desktop](evidence/workflow/approved-handoff-1440.png), [mobile](evidence/workflow/approved-handoff-375.png).

## Recommended Stage 5 scope — proposal only

After separate approval, implement one-element AI regeneration with a typed patch contract, domain/server enforcement of locks, preserved alternative versions, explicit comparison/application, generation provenance and unchanged cost safeguards. Begin with deterministic mocks and saved fixtures; any paid testing or changed spending limits requires separate human approval. No Stage 5 code was implemented.
