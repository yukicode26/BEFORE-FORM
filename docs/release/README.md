> **Post-MVP update, 22 December 2026:** the original MVP was already committed and pushed under separate approvals, with reachable author/committer metadata verified as GitHub user/service noreply. Stage8 Remix/Handoff and both v6 exports are now human-approved. A scoped local Remix fix commit is authorized; await fresh push approval. [Current validation review](../validation/FINAL-REVIEW.md). The original release snapshot below is historical, including its earlier Stage8/metadata gates.

# Project 09 — BEFORE FORM MVP release review

Status: local MVP commit authorized and final verification complete. No push, GitHub release/tag or deployment is authorized.

- Stage 7 functionality: human-approved.
- Visual design / UX: provisionally accepted as an MVP, still open to improvement.
- **Stage 8 real-world validation: pending.** Workflow preparation and agent walkthrough are complete; human Project 10 sessions, creative-fit evaluation and final validation verdict are not.
- [Remaining UX findings](../validation/FINDINGS.md) and [proposed V2 backlog](../validation/V2-BACKLOG.md) remain open. No redesign or V2 implementation is part of this release.
- Public application: default Fieldnotes, complete deterministic Mock demo. Live operations are blocked by client guards and the built CSP; no public paid backend.

## Remaining UX work

New projects still show the AFTER HOURS sample; brief commit requires all three discovery answers; Mock content and feedback do not adapt to a new project; source-based Remix cannot author arbitrary new creative values; expanded generation content pushes the active task down the page; Handoff location is lost on reload. These are documented MVP limitations, not claimed fixed by this release. See the evidence-linked backlog for proposed priorities and future acceptance criteria.

## Git content and privacy boundary

Commit only code, documentation, isolated fictional screenshots/test exports and explicitly reviewed AFTER HOURS fixtures required by tests/dev replay. Browser-local notebooks and actual storage remain outside Git. No data was reset or removed locally.

Ignored: real `.env`/`.env.*`, `.before-form` usage/locks, logs, builds/coverage/dependencies and local `usual-browser.json` / `private-http.json` records. The **only environment example** is `.env.example` with placeholders and Live=false. Public instructions do not include a personal home path or links to actual browser-local notebook IDs. Safe fictional fixtures retain consistent test IDs and structured responses; these are not API credentials or user project backups.

`node docs/release/audit-git.mjs` scans actual indexed bytes and reachable history blobs for the locally configured exact key (without displaying it), token/private-key patterns and forbidden paths. It prints only safe counts and flags. Review [GIT-AUDIT.json](GIT-AUDIT.json) for the staged snapshot; after commit use `node docs/release/audit-git.mjs --check` without changing files. This is a bounded audit, not a guarantee against every possible secret format or future staging mistake.

**Metadata caveat:** the existing initial commit uses non-noreply author/committer email metadata. No address is copied into this report, and existing history is not rewritten without separate authorization. The unpublished MVP commit now uses the verified GitHub noreply for author and committer. Repository-local email is configured; global settings are unchanged. The already-published initial commit still requires a separate rewrite decision. See [email privacy review](EMAIL-PRIVACY.md). Do not push until existing metadata has been reviewed and its publication or a separate cleanup is explicitly approved. A clean file-content audit does not remove that historical metadata.

## Verification and release gate

Fresh results are recorded in [VERIFICATION.md](VERIFICATION.md). Previous stage evidence is preserved as historical evidence, not silently relabelled a fresh usability study. Stage 8 remains pending even when software checks pass.

The requested commit title is exactly:

```text
feat: complete Project 09 — BEFORE FORM MVP
```

After that local commit, stop. Before a later approved push/deploy: review Git metadata/privacy, select visibility/host, verify remote CI, export private notebook backups, inspect the static-only artifact and follow the [deployment plan](../production/README.md). No actual key, local ledger, private records, source repository or Storybook is deployed with the public demo. Keep existing request count 2/2 and USD 0.10 unchanged; no additional paid request is authorized.
