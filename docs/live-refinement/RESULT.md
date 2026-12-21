# Stage 5B — one Live refinement succeeded, awaiting review

日本語: 承認された追加1回だけを実行し、Haiku 5.5から有効な部分変更案を受け取ったで。色・文字組みを保ち、LayoutとMotionの選択採用、履歴、再読み込み、復元まで確認しました。Liveは無効、現在の操作モードはMockです。既存8件は残し、結果は別の9件目として普段のChromeに保存しています。

Simple English: The one approved Live refinement succeeded. Locked values, selective acceptance, history, reload and restoration passed. Live is disabled and Mock is selected. Existing projects are preserved; the result is saved as a separate review project.

## Actual outcome

| Measurement | Observed result |
| --- | --- |
| Model | Claude Haiku 5.5 — `claude-haiku-5-5` |
| Additional paid submissions | **1**, HTTP 200; no retry or fallback |
| Input / output | **1,135 / 991 tokens** |
| Estimated request cost | **USD 0.000609** |
| Response time | **9.451 seconds** from submission to completed backend HTTP response, including the existing token preflight; not a model-only latency measure |
| Historical Stage 4B estimate | USD 0.0008841, original entry unchanged |
| Combined estimated spending | **USD 0.0014931 / USD 0.10** |
| Remaining application budget | USD 0.0985069; this is not provider account credit |
| Lifetime requests | **2/2**, no remaining authorized request |
| Reservations | 0 unresolved |
| Final server/browser modes | **Live disabled / Mock** |

Provider authentication and structured-response validation succeeded. The exact returned model matched the requested model. Usage/cost was calculated by the existing backend and checked independently from the recorded tokens. Application estimates are not a provider invoice; no separate billing-console reconciliation was performed.

The single workflow ran on **20 December 2026, 19:32:55–19:33:08 AEDT**. Request ID: `1d5cf1bc-a609-4d55-a1c1-c0297e32f9c6`. [Machine-readable result](evidence/live/result.json), [validated actual response](evidence/live/validated-response.json), [postflight security/usage checks](evidence/live/postflight.json).

## Generated creative changes

- **Art direction:** oversized botanical silhouettes, immersive close-up crops and subtle tactile paper/shadows using the existing palette and typography. Kept as an unaccepted proposal for the selective-acceptance test.
- **Layout:** experimental asymmetric editorial grid; offset/full-bleed plant portraits, staggered care notes and generous text margins; mobile single-column interpretation; visible opening hours and workshop CTA, no checkout.
- **Motion/interactions:** optional, user-triggered reveals and playful leaf/plant interactions; no continuous movement or parallax; keyboard controls, visible focus and reduced-motion alternatives.

These are creative proposals, not implemented website behavior. English rationale and descriptions were returned. The response contained only artDirection/layout/motion and rationale; palette and typography were not returned as replacement fields. The approved workspace UI/fonts/colours were not changed.

## Verification and saved versions

1. Created an isolated fictional **AFTER HOURS — Stage 5B Live Review** with a saved baseline **v6**. Palette and typography were locked and baseline decisions were approved solely for this test copy; no existing project's decisions were approved or edited.
2. Generated one real proposal, saved independently. Current working values remained exact before any acceptance.
3. Accepted **Layout and Motion only**, creating **v7**. Locked palette/typography retained their exact values and source. Unaccepted Art direction and its approval stayed unchanged. Changed choices required fresh approval. Studio, provenance and History agreed on v7.
4. Reloaded and verified the saved accepted session, live provenance and v7 history.
5. Restored baseline v6 as **v8**, retaining the complete accepted v7 and all earlier versions. Locks and baseline choices were restored, with approvals cleared for fresh human review. Reloaded again and verified both v7/v8 still exist.
6. Selected Mock, stopped the temporary Live backend in cleanup, and restarted localhost backend with Live=false, total request cap 2, concurrency 1 and the unchanged USD 0.10 budget. Exclusive attempt marker and exhausted durable cap prevent another request under this authorization.

The current working direction is intentionally the restored baseline **v8**. The real generated proposal remains in **Saved refinement**, and its accepted snapshot is inspectable as **v7**. Seeing the original working preview is the expected restoration outcome, not a substituted Mock response.

## Open it in the usual browser

[Open the saved Stage 5B review project](http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects)

Or Projects → **AFTER HOURS — Stage 5B Live Review** → **Refine selected elements** → **Saved refinement: Live · Claude Haiku 5.5 · success · accepted**. It displays 1,135 input / 991 output tokens and USD 0.000609. History → **Inspect v7** shows the accepted changes; v8 is the restored baseline.

The top Mock mode controls the **next operation**; the saved response is explicitly labelled **Live Claude refinement**. The separate **Generated directions** area still contains the original three simulated examples. Its proposal-set count is for full three-direction generation, not this saved partial refinement. Do not click the Stage 4B “Open saved Claude directions” action to find this new result.

The validated backup was appended using the normal Projects import UI in the existing Google Chrome origin. Import assigns a new project ID (`LOCAL_NOTEBOOK_ID`) while retaining the original test/provenance identity (`a01e3070-091b-4441-9b25-db1f09186003`). Native Chrome confirmed saved content, v7/v8, locked sources and reload persistence. All eight original project names/IDs, version counts and modified dates remained; the library now has nine notebooks.

Project7 was exported before/after adding the separate review notebook: its entire project object is identical, including its two existing Mock attempts. The imported live project was also exported and matched the validated backup exactly apart from its new project ID. [Usual-browser preservation evidence](evidence/live/usual-browser.json). Raw personal backups remain in Downloads; no personal project contents were copied into repository evidence. No localStorage reset, overwrite or original-project restore was performed.

Screenshots: [Live proposal desktop](evidence/live/live-proposal-1440.png), [mobile](evidence/live/live-proposal-375.png), [final history desktop](evidence/live/final-history-1440.png), [mobile](evidence/live/final-history-375.png).

## Fresh checks and limitations

- Added three offline tests replaying this genuine response for schema/usage, exact locks/unaccepted elements, selective acceptance and retained restoration history. **272 tests / 45 files passed**; lint, TypeScript, production build, Storybook build and final lint passed. No extra provider requests from automated tests.
- Fresh actual browser workflow: isolated Chromium on desktop/mobile plus native usual Chrome import, inspection and reload. No fresh Firefox/WebKit full sweep, coverage run or manual screen-reader review claimed for this paid test. Earlier Stage 5 checks remain documented separately. Existing MDX/chunk warnings and previously documented development dependency warnings remain.
- Postflight independently validated both ledger entries, preserved original entry, cost arithmetic, eight-version backup, no pending reservations, ignored 0600 environment, server Live=false, Mock default and zero exact-key matches across available artifacts/logs. The key never entered frontend/browser storage, prompts, response or chat.
- Before the resumed attempt, the previous interrupted turn had changed `.env` request cap to 2 but had not started a Stage 5B request: ledger still held one entry, no attempt marker/result existed, old backend remained Mock-only. Reaffirmed approval was treated as the same single outstanding request, not permission for two additional requests. No paid retry occurred.
- No application implementation defect or test failure was encountered in the successful real workflow. No UI, shared component, storage schema, provider SDK, package or production logic changes were needed. Human creative quality/visual acceptance remains pending; generated suggestions are not production implementation.

## Files and next gate

Created controlled execution/postflight scripts and real response/backup/screenshots under `docs/live-refinement/`; added `src/website/ai/liveRefinementFixture.test.ts`. Updated progress, roadmap and plan links. The private ignored `.env` lifetime cap is now 2, Live remains false and USD 0.10 remains unchanged; exclusive `.before-form/stage5b-live-attempt.json` is ignored. The original usage ledger entry is intact with exactly one new successful entry.

Do **not** rerun `run-once.mjs`, the old first-live runner or the historical preflight expecting 1/1. `node docs/live-refinement/postflight.mjs` is a safe read-only verification command (local status GET only). Any further paid request or limit change requires new human approval. Stage 6, commit, push and deployment were not started. Stop for review.
