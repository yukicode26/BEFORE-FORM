# Real-use session workflow

Start with one session by the human creative director, on a familiar device/browser. This is internal validation, not a market-fit study. Additional people, recording or external sharing are not arranged or authorized. Use a second device width or keyboard-only pass after the main session. Do not add analytics or record screens/audio without the person's agreement.

Before starting, copy [SESSION-RECORD.md](SESSION-RECORD.md). Keep raw observations separate from explanations. Ask the person to describe their intent, without giving instructions first. Offer help when stuck, record the exact help, and mark the task assisted. Do not count an assisted completion as unaided.

## Session tasks and evidence

| Task | Ask the person to do | Success evidence / stop rule |
| --- | --- | --- |
| T1 Find the project | Open the saved Project 10 notebook | Correct notebook and origin identified; no duplicates needed. Record confusion caused by the sample Studio. |
| T2 State the idea | Enter a real initial brief and discovery answers | Meaningful human answers saved, not placeholders. If unknown, stop here and record unfinished discovery. Test partial draft reload before committing. |
| T3 Explore proposals | In Mock, request and inspect the three directions | Can locate and distinguish proposed vs current values. Record relevance separately: fixed plant examples cannot pass Project 10 creative-fit evaluation. Never imply Claude was called. |
| T4 Compare / choose | Explain differences and identify what to keep | Human can explain a relevant choice. With unsuitable samples, mark **blocked: no relevant proposal**, not success. Inspecting samples is only a workflow rehearsal. |
| T5 Lock / refine / remix | Preserve intentional values and request one change | Only if the draft is relevant. Compare exact locks and unselected elements before/after; inspect proposal without applying automatically. Mock feedback is not interpreted. Manual Remix does not edit arbitrary values. |
| T6 History / return | Find a version, reload and restore intentionally | Can find accepted change and sources; restoration creates a new unapproved version and keeps older history. Use a duplicate if the person wants to protect a working direction. Record Handoff/task navigation after reload. |
| T7 Approve / hand off | Approve only actual chosen values and export Markdown/JSON | Values, revision, approvals and provenance match; someone can identify approved vs pending. Do not approve unsuitable samples to complete the test. No Project 10 coding agent is run. |
| T8 Backup / resume | Export complete project JSON and identify how to restore | Person distinguishes notebook backup from developer JSON. Import is optional and appends a clearly labelled independent copy; original stays intact. Never clear storage. |

Use the same real project across sessions; do not make the test appear successful with a different sample brief. For safety-critical restoration/export rehearsal, explicitly label a duplicate as a rehearsal and keep that result out of Project 10's final creative decisions.

## What to record

- Task outcome: unaided / assisted / blocked / abandoned / not attempted.
- Start/end and elapsed time only when actually measured. Leave blank otherwise. Record pauses and observer help; automated times are not human times.
- First click/path, wrong turns, confusing labels, scrolling/context loss, exact error/notice, and before/after revision IDs.
- The person's own words as quotes only if actually spoken/written; otherwise observer paraphrase. Do not invent satisfaction scores or user demand.
- After each task ask how easy it felt on a declared 1–5 scale (1 very hard, 5 very easy) and why; allow no answer. These are planned ratings, not collected data yet.
- At the end: what helped thinking, what got in the way, what felt generic, and whether the handoff was usable. Ask what they would change first before showing backlog ideas.

## Validation gates

Safety gate: no data loss, secret exposure, unauthorized request or automatic approval. Stop immediately if one occurs; preserve evidence and backups.

Workflow gate: record whether T1/T2/T3/T6/T8 can be completed unaided. An incomplete brief is not forced through. Any blocked task stays visible in the report.

Creative-usefulness gate: three relevant, meaningfully different proposals; a human can explain an intentional selection/refinement; final instructions need no invented creative decisions. This gate is **not passed by Mock**. With current constraints, expect it to remain unevaluated or blocked until relevant content can be authored through an approved path.

Review gate: compare real session evidence with [FINDINGS](FINDINGS.md), revise the proposed backlog and ask for explicit V2 scope. Stage 7 functional approval and provisional visual acceptance do not authorize a redesign or a paid request.

## If a Live test is later requested

Prepare a separate proposal only: approved non-sensitive Project 10 brief, one explicit operation, model availability/pricing rechecked against official documentation, exact token ceilings and conservative maximum cost, no retries, one request and no concurrency. Existing cap is 2/2 consumed and USD 0.10 unchanged; any additional request/cap change/temporary Live needs new explicit approval before configuration or execution. Do not ask for the key through chat. After any future approved attempt, validate results without automatic application, preserve history and return to Mock/Live disabled. This document authorizes none of those actions.
