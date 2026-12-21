# Stage 8 — Real-world validation

**Remix and Handoff validation is human-approved.** On 22 December 2026, the creative director confirmed that both UNWRITTEN **v6 Markdown and JSON exports** were reviewed successfully and approved the saved-direction Remix fix for a local commit. This is human-reported validation, distinct from the isolated automated checks. No participant timings, ratings or broader final visual acceptance are inferred.

BEFORE FORM remains an MVP. Stage 7 functionality is approved; the overall design and UX remain provisionally accepted with improvement opportunities. V2 implementation, another paid request, push and deployment require separate approval.

## Validated workflow

The actual saved brief produced three Live Haiku 5.5 proposals: Fracture Press, Liquid Drafts and Keystroke Archive. A real-use defect exposed that Remix still read the original sample library. The scoped fix connects saved sets to Remix without changing originals or automatically applying a proposal, and records per-element generation provenance in history and exports.

The verified workflow combines four Fracture Press elements with Liquid Drafts motion, explicitly applies and approves a new version, exports consistent Markdown/JSON, survives reload and retains restorable history. The human reviewed the actual v6 exports. Automated acceptance/restoration checks used independent synthetic and saved-response replay contexts; they did not overwrite the user's project or substitute for human approval.

Use [Projects](http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects) in the usual Chrome profile → **unwritten → 04 Remix**. Keep the same origin; another hostname, port or profile has separate browser storage. [Detailed steps and fix verification](REMIX-SOURCES.md).

## Validation pack

| File | Use |
| --- | --- |
| [Current review](FINAL-REVIEW.md) | Human approval, verified outcome and remaining gates |
| [Findings](FINDINGS.md) | Real-use bug, resolved gaps, reproduced friction and hypotheses |
| [V2 backlog](V2-BACKLOG.md) | Remaining priorities and acceptance criteria; not implementation approval |
| [Remix fix](REMIX-SOURCES.md) | Root cause, implementation, tests, limitations and operating steps |
| [Bounded Live test](UNWRITTEN-LIVE-PREPARATION.md) | Earlier preparation and completed authorized test; raw data stays private |
| [Project 10 intake](PROJECT-10.md) | Current update above the original historical planning template |
| [Session workflow](WORKFLOW.md) / [session record](SESSION-RECORD.md) | Protocol for additional studies; no invented participant metrics |

## Verification and boundaries

The verified fix passed **314 tests in 50 files**, coverage, ESLint, TypeScript, production build, public Mock-only artifact gate, Storybook build and final lint. Three browser workflows passed; 30 responsive checks cover five widths. Chromium/WebKit axe checks passed; Firefox axe crashes remain unresolved. Saved real-response replay adds ten Chromium responsive/axe checks. [Full evidence and limitations](REMIX-SOURCES.md#fresh-verification).

The historical preparation evidence below `evidence/` is an **agent-operated** walkthrough with provisional test assumptions, not the actual UNWRITTEN project or a human study. Its old blank-project snapshots are not current notebook state. Do not import that test backup into the user's library. The previous v4 observation in the fix report describes the pre-approval check; current v6 acceptance is the human's subsequent report.

Mock remains a complete deterministic demo: it does not interpret a new brief or creative feedback. The bounded Live request succeeded, but no further request is authorized. Live is disabled, public production is Mock-only, lifetime request cap is exhausted at **3/3**, and the USD0.10 application budget is unchanged. No storage reset, additional paid call or deployment occurred during validation documentation/commit preparation.

## Simple English summary

The creative director approved Remix and Handoff after reviewing both v6 exports. Saved proposals now work in Remix with correct source records. The remaining UX findings and V2 backlog stay open. No redesign, extra paid request, push or deployment is approved.

## 日本語の要約

RemixとHandoffは人による検証で承認され、v6のMarkdownとJSONも確認済みだで。保存済み案からの組み合わせと来歴の書き出しを直しました。残るUX改善はV2候補として記録し、実装・追加の有料通信・プッシュ・デプロイは別の承認を待ちます。
