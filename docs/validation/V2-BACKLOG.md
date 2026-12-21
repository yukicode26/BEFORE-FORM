# Proposed V2 backlog — not approved for implementation

Stage 8 Remix/Handoff and both v6 exports are human-approved. The saved-source connection and element-provenance defects are **closed by this fix**, not deferred V2 features. Remaining priorities below combine earlier expert observations and the real Project 10 workflow. They are proposals, not implementation authorization or final visual acceptance. P1 affects a core task; P2 needs further evidence.

| ID / priority | Problem and proposed outcome | Evidence / confidence | Acceptance criteria for a later approved change | Dependency / next validation |
| --- | --- | --- | --- | --- |
| V2-01 · P1 | Separate a genuinely new project from sample content; show that project's identity and next step. | F1 reproduced; human impact untested. | New non-sample project is not presented as AFTER HOURS/plant work; sample demo remains intentionally available; no fabricated approved creative values; existing projects unchanged. | Observe T1/T2 first. Does a blank-first experience resolve confusion without redesigning the whole app? |
| V2-02 · P1 | Make incremental brief saving and draft-vs-committed status understandable. | F2 reproduced. | Initial idea can be safely retained/versioned without fake discovery answers; missing answers are clear; generation/approval readiness remains enforced; reload/history remain consistent. | Agree how incomplete context is represented; preserve schema compatibility/migration strategy if changed. |
| V2-03 · P1 | Enable a relevant human-authored direction without paid AI; make Mock's limits unmistakable. | F3/F6 confirmed; desired editing scope needs input. | A person can enter and compare project-specific choices/rationale through a supported UI; validation, locks, explicit acceptance, history and approvals apply; no hidden API request; existing sample remains labelled. | Validate the smallest useful authoring path before adding editors/import formats. Contextual Live generation is a separate paid-test/authorization question, not permission implied by this item. |
| V2-04 · P1 | Keep the active planning task discoverable beside saved generation content. | F4 measured; user search cost unmeasured. | On 375/1440px the person can reach current task and saved proposals without losing context; keyboard focus/reduced motion preserved; task evidence improves against this MVP baseline. | Watch T3–T7. Test small navigation/disclosure changes only after explicit visual scope approval. |
| V2-05 · P1 | Keep task navigation stable across refresh and return links. | F5 reproduced. | Brief/Discover/Studio/Remix/History/Handoff preserve intended task on reload/direct open; invalid/stale IDs fail safely; existing review/proposal URLs and origin/data preserved. | Confirm desired back/forward behavior; add route regression cases when implementation is approved. |
| V2-06 · P2 | Preserve the reason behind an approved mixed direction and unresolved questions in handoff. | Source review / hypothesis, not user demand. | Human rationale and pending questions, if adopted, are versioned and distinct from AI rationale/approval evidence; MD/JSON stay consistent; no fabricated intent. | Both v6 exports are reviewed and consistent. A separate developer comprehension check is still needed before adding rationale/question fields. |
| V2-07 · P2 | Improve backup/origin comprehension if users mistake an empty origin for lost data. | Prior stages documented origin confusion; no new human confirmation in Stage 8. | Person can identify current origin, export full notebook and restore independently; no automatic transfer/reset or cloud scope creep. | T1/T8 comprehension, especially 5174 vs 4174. Keep existing backup controls. |

## Closed validation fixes

- Saved AI proposals → Remix source selectors, stable source identities, retained original libraries: fixed and human-approved (F7).
- Per-element generation provenance across approval, history, reload and MD/JSON handoff: fixed and human-approved (F8, v6 exports).
- These are regression baselines. Do not reopen them as a request for a new AI provider, redesign or another paid test.

## Suggested order after human review

Relevant saved Live proposals can now enter Remix and approved handoff. Next confirm the remaining F1/F2/F5 friction in real use, and decide whether offline human authoring is needed beyond the existing manual source selection. Then agree a small P1 scope around V2-01/02/03/05. Use observed task behavior to scope V2-04; do not use provisional visual acceptance as permission for a broad redesign. V2-06/07 remain research candidates until supported by evidence.

Keep visual taste notes in session records, linked to concrete task consequences where possible. No new colour palette, type system, winning concept, extra dashboard, account system, cloud database, public Live endpoint or unrelated feature is proposed here.

## Maintenance carried forward, not new Stage 8 findings

Firefox axe crashed during this fix verification; its full workflow/responsive tests passed with axe skipped, so investigate test/runtime reliability and rerun before claiming complete three-engine accessibility coverage. Two previously recorded moderate development dependency entries (glob/minimatch), host HTTPS/headers/caching validation, manual screen-reader testing and remote CI remain in [Stage 7 verification](../production/VERIFICATION.md). Track these separately from product UX priorities. No install, deployment or paid request is authorized by this backlog.
