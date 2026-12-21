# Stage 6 — Developer Handoff & Export

Stage 5B was approved by the human creative director in the Stage 6 instruction on 20 December 2026. Stage 6 is implemented and awaiting human review. Stage 7 has not started. No paid request, Live enablement, budget change, dependency installation, commit, push or deployment was performed.

## Open and review

[Projects preview](http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects)

1. Use the same Chrome profile and exact `127.0.0.1:5174` origin as your saved projects. The existing nine notebooks are still present; other origins have separate storage.
2. Open a project from Projects, then choose **06 Handoff** in the notebook workflow. On small screens, scroll the existing horizontal navigation to Handoff.
3. **Preview section** switches between the complete Markdown package, creative brief, design tokens, implementation guide, Codex prompt, Claude prompt and complete JSON.
4. Pending elements are clearly labelled and their decision values, sources and tokens are withheld. Locks preserve values but do not approve them. **Review decisions** returns to Studio. Save any pending brief/feedback edits, then personally approve the current five decisions when satisfied.
5. Once ready and autosave is healthy, use **Copy approved handoff**, **Download Markdown**, or **Download JSON**. Selecting an agent prompt changes the copy action to **Copy Codex prompt** or **Copy Claude prompt**. Legacy `.txt` download is retained.
6. Every successful preparation saves one immutable approved snapshot. Repeating another output format for that same revision reuses it. Expand **Saved handoff snapshots** to see recorded revisions and dates. Copies/duplicates keep historical package identities; the new project name requires review again.

The Stage 5B notebook `AFTER HOURS — Stage 5B Live Review` currently contains restored **v8**, with all approvals correctly cleared. Its Live Layout/Motion acceptance remains in **v7**. Stage approval does not approve these restored creative decisions. The agent did not approve or change the user's values to enable export. Review current choices in Studio, or inspect/restore v7 in History and personally approve the restored draft if that is the direction you want to hand off.

## Package contents

| Output | Contents |
| --- | --- |
| Creative brief | Purpose, audience/goals/constraints from the three discovery answers, saved feedback, per-element approval/lock/source information |
| Design tokens | Exact approved palette and typography, semantic CSS-variable candidates; spacing and accessibility implementation requirements explicitly distinguished from human creative approvals |
| Implementation guide | Repository discovery, stack, isolated implementation, approved art/layout/motion, ordered steps, responsive/accessibility/testing acceptance checklist and authorization boundaries |
| Coding-agent prompts | Separate ready-to-use Codex and Claude instructions embedding the same approved contract as reference data; no live model call is needed |
| Complete Markdown / JSON | The same project identity, creative revision, approval events, decisions, tokens, guide and both prompts |

Colour role mapping is a candidate mapping, not proof of contrast. The next implementation must verify contrast and font availability. Project design typography is the selected project's data; it does not change the approved sans-serif Fieldnotes interface.

## Architecture and persistence

- `src/website/handoff/bundle.ts`: pure typed contract builder, approval/provenance evaluation, Markdown/JSON rendering and agent prompts. No storage, React, API or clock calls. Output is deterministic for a given saved session/context.
- `documents.ts`: captures only ready, unchanged saved revisions; deduplicates per revision/content. Pending editor changes, incomplete context or a stale preview reject capture.
- `DeveloperHandoff.tsx`: application-only UI composed with existing public Button/Select and the notebook Handoff layout. `handoff.css` only scopes its labels, spacing and output. Clipboard/download operations do not invoke AI.
- ProjectStore waits for saving, validates the expected bundle against saved state, records the snapshot, and waits for persistence before output. Failed storage leaves the original persisted bytes and recoverable in-memory snapshot intact; output is blocked. Clipboard failure reports that the snapshot was saved and offers download/manual-copy alternatives.
- Root project/storage/backup schema remains **2**. Existing Handoff record **schema 1** and the frozen Stage 2 renderer remain unchanged. New developer records use **schema 2** and embed the first developer contract format **schema 1**. This is an additive record variant, not a destructive migration.
- Import reconstructs a new package from its referenced historical approved revision and rejects mismatched content, text, prompts, tokens, unexpected bundle fields and unsupported record versions. Historical project identity remains in duplicate/imported snapshots; new output uses the current project's identity.
- Approval comes from the actual approval event for the current values and brief/feedback, never a lock or AI result. Restoration clears current approvals. Provenance references only actually applied/accepted recorded generation data at or before the package revision. A source name alone is not evidence of a Mock or Live request.
- Full notebook history and all package snapshots remain in **Export project JSON**. **Download JSON** in Handoff is a coding-agent contract, not a restorable notebook backup. It intentionally excludes unapproved alternatives and unrelated historical project content.
- User content remains plain text/JSON. Markdown code fences adapt to embedded backticks; reference text is never executed. Prompts explicitly distinguish reference data from instructions. This does not guarantee how a future external coding agent will behave.

## Verification and evidence

See [fresh verification](VERIFICATION.md), [browser evidence](evidence/browser-results.json) and [read-only security report](evidence/security.json).

- [Desktop approved package](evidence/approved-handoff-1440.png)
- [Mobile approved package](evidence/approved-handoff-375.png)
- [Desktop design tokens](evidence/tokens-1440.png)
- [Mobile pending state](evidence/pending-375.png)

Screenshots use isolated fictional samples with test-only human approvals. They do not approve or overwrite existing user projects.

## Files changed in this stage

Existing source files: `application/Application.tsx` (injected Handoff and stage guidance), `application/model.ts` (additive document union), `application/schema.ts` (historical package validation), `application/store.ts` (snapshot capture method), `fieldnotes-refined/FieldnotesRefined.tsx` (optional content slot preserving its default prototype).

New source files: `handoff/bundle.ts`, `handoff/documents.ts`, `handoff/DeveloperHandoff.tsx`, `handoff/handoff.css`, `handoff/bundle.test.ts`, `handoff/DeveloperHandoff.stories.tsx`.

Documentation: this folder's report, verification scripts, preservation hashes and evidence; `docs/ROADMAP.md`, `docs/PROGRESS.md`. Existing shared components, old tests, domain/provider/backend logic and package files were not changed by Stage 6. The checkout already had extensive uncommitted/untracked earlier-stage work; it was preserved.

## Limits and next gate

No downstream application is generated, run or deployed; these are actionable handoff documents. No PDF, ZIP, authentication, remote sync or new AI operation was added. Clipboard permissions depend on the browser; downloads/manual copy remain available. Saved packages are listed locally and included in notebook backups; old package files are not a new project-import format. Automated axe does not replace human contrast, screen-reader or final visual review. Remote GitHub CI has not run.

Review the interface, package content, approval boundaries and exported files before choosing the Stage 7 scope. No Stage 7 work is authorized. Optional future commit title, only after separate approval: `feat: add approved developer handoff packages and exports`.

## Simple English summary

Stage 6 turns approved choices into a brief, tokens, a build guide and Codex/Claude prompts. Markdown and JSON use the same saved version. Pending choices stay hidden and block export. Existing projects and Live results are kept. No paid API call was made. Human review is next.

## 日本語の要約

Stage 6では、承認した内容をブリーフ・トークン・実装ガイド・CodexとClaude用プロンプトにまとめたで。MarkdownとJSONは同じ保存版を使います。未承認の値は出力せず、既存プロジェクトとLive結果もそのまま残しています。有料API通信は増やしていません。次は人による確認です。
