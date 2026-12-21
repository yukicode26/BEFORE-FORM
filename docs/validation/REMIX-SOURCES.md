# Stage 8 — saved generation sources in Remix

Status: human-approved on 22 December 2026 after successful review of both actual UNWRITTEN v6 Markdown and JSON exports. The scoped local bug-fix commit is authorized; no push, deployment or additional paid request.

## Root cause and correction

The saved proposal comparison used `generationData.records`, but the Remix workspace and intelligent Remix context used only `project.directions`. That legacy three-source library still contained AFTER HOURS examples until an entire generated proposal was applied. Saving valid Live proposals did not make them selectable in Remix. Every generation also reused IDs 0/1/2, so merely concatenating sets would select the wrong values.

A project-specific source resolver now exposes every successful saved set, newest first, using stable `saved:<record index>:<direction index>` references. Generation records are append-only and completed sets immutable. Failed/in-flight sets are excluded. Original source IDs and pending selections remain valid; earlier sources stay available with an explicit label. Earlier saved generations with repeated names receive a generation label. No direction library, brief, working decisions or saved proposal is replaced to populate selectors. A legacy sample comparison opens the latest saved pair while retaining pending element picks; an existing manual Remix comparison is retained.

The same resolver feeds manual Remix, storage validation and pending intelligent Remix context. Existing Select, Button and Checkbox primitives and the approved comparison layout are reused. Storybook Docs and Select implementation were inspected; no shared component, dependency or previous prototype changed. Source preview text uses the current project name instead of AFTER HOURS; these remain illustrative compositions, not generated artwork or installed font previews. Source-caption/type sample backgrounds use existing palette colours to avoid illegible overlays without changing the palette values.

Manual acceptance now records the exact generation, direction, changed unlocked elements and creative revision. Stored attribution is checked against the actual history snapshot, source values and lock state. Locked or unchanged elements are not attributed to a new source. Handoff Markdown and JSON credit the recorded Live/Mock model, request, direction and application revision, with request-level usage labelled as shared rather than a charge for each element. Legacy documents are unchanged; earlier source labels without recorded generation evidence are not promoted to Live provenance.

An interaction regression also caught a remount: adding manual per-element application records changed the whole-proposal view key, resetting the Remix page and hiding its success message. Only whole-proposal application records now trigger that rehydration; manual Remix stays on its current page.

## Open and use in the usual browser

1. Reload the existing `http://127.0.0.1:5174` preview in the same Chrome profile. `localhost`, another port or another profile has separate storage.
2. **Projects → unwritten → 04 Remix**. No review fixture/import/new AI request is needed.
3. Choose **Fracture Press** on the left and **Liquid Drafts** on the right. **Keystroke Archive** is also available. Earlier sample sources are explicitly labelled “earlier library”.
4. Borrow **Colour palette, Typography, Art direction and Layout** from Fracture Press. Borrow **Motion** from Liquid Drafts. Alternatively choose those exact names in the five source selectors. These are pending choices, not applied decisions.
5. Check the five selections, then **Apply remix as new draft**. Locked values always remain exact; unlock only if the human intends to replace them.
6. **Review working draft → Approve current draft → 06 Handoff**. After saving, **Download Markdown** and **Download JSON** export the same approved version. Changed decisions require this fresh approval.
7. Reload to confirm the saved decisions. **05 History** retains prior versions; restoration creates a new draft and requires fresh approval. **Export project JSON** remains the complete restorable backup; Handoff JSON is the developer contract.

Actual usual-Chrome check: after reload, left Fracture Press/right Liquid Drafts, all three saved names in the menu, and earlier examples separately labelled. The real notebook was already **v4, 5/5 approved, 0/5 locked** at this task; those working values and approvals were not replaced or reapproved. Only comparison navigation/source references were updated by normal autosave. Full apply/approve/export verification used isolated browser storage, not the actual approved notebook.

## Fresh verification

- Initial existing logic run: 180 passed, 16 failed and 8 errors due to sandbox-denied localhost listeners (`EPERM`). Permissioned rerun: all 196 existing logic tests passed. This rerun happened after the initial implementation edits; it is not described as an untouched-code baseline.
- Final `npm run test:coverage`: **314 tests / 50 files passed** (all existing tests, six new domain/storage/export regressions, one new Storybook interaction story).
- Coverage: statements **87.57%**, branches **86.76%**, functions **87.01%**, lines **95.27%**.
- ESLint, TypeScript, production build, public Mock-only artifact check, Storybook build and final ESLint: **passed**. No API-capable production connection, source maps or credential matches in the public artifact.
- `verify-remix.mjs`: Chromium, Firefox and WebKit independently pass manual four-plus-one selection, pending selection reload, explicit application, approval, both actual download contents, approved snapshot reload, history restoration, original proposal/brief preservation and independent-project isolation. No AI endpoint requests.
- Each browser checked at **320, 375, 768, 1024, 1440px** for Remix and Handoff: **30 responsive checks**, no document overflow. Reduced motion enabled; keyboard Enter used to borrow Motion.
- Automated axe checks: Chromium and WebKit **20 checks passed**. Firefox repeatedly crashed during axe evaluation, including a standalone rerun; its complete workflow/responsive checks passed with axe explicitly skipped. No claim of Firefox axe completion.
- Saved genuine UNWRITTEN response replay, in a separate Chromium context: complete workflow, both download contents and **10 additional responsive/axe checks passed**, with all API routes blocked. The user's actual project was never imported into their usual browser or changed for this test.
- Actual ledger hash unchanged: 3 lifetime requests, estimated USD 0.0025897, unchanged USD 0.10 and cap3, Live=false. Exact configured-key scan of **587** source/documentation/untracked and built files passed; actual environment and raw evidence remain Git-ignored.
- Existing CI workflow reviewed: Node24, lint/types, Chromium coverage, production artifact gate and Storybook build match the local checks. Remote CI was not run because no commit/push is authorized.

Intermediate new-story failures were fixed: application remount and an ambiguous test query for Motion (checkbox versus combobox). Two contrast issues found by the new source previews were corrected without changing generated decision values. Final checks above are fresh successful runs. Storybook still reports the existing missing-MDX and large-chunk notices; builds succeed.

`node docs/validation/verify-remix.mjs --browser=chromium` (or `webkit`) runs the isolated synthetic journey with axe. Firefox's documented fallback is `--browser=firefox --skip-axe`. `--saved-live` additionally requires the locally preserved ignored UNWRITTEN backup and validated response; it replays saved data, never calls a provider. Do not run historical paid-request scripts for regression verification.

Private downloads, screenshots and detailed results are retained under ignored `.before-form/remix-verification/`, including desktop1440/mobile375 previews. No full user brief, project identity, downloaded contract or private browser storage is added to Git.

## Files changed by this fix

- `src/website/application/remixSources.ts`: project-specific source references and legacy comparison defaults.
- `src/website/application/Application.tsx`, `src/website/ai/RefinementPanel.tsx`: shared source resolution and correct manual-remix view lifetime.
- `src/website/application/store.ts`, `src/website/application/schema.ts`, `src/website/ai/generation.ts`: element application records, persistence and snapshot validation.
- `src/website/fieldnotes-refined/FieldnotesRefined.tsx`: distinguish source choices and project-specific illustrative preview text/readability.
- `src/website/handoff/bundle.ts`: exact generation/direction provenance in both export formats, preserving old documents.
- `src/website/application/remixSources.test.ts`, `remix.fixtures.ts`, `Application.stories.tsx`: six regression tests, synthetic fixture and full interaction story/Docs.
- `docs/validation/verify-remix.mjs`, this report, `docs/PROGRESS.md`, `docs/ROADMAP.md`, `docs/validation/PROJECT-10.md`: repeatable verification, result and next review. Previously uncommitted Live preparation notes are preserved.

## Remaining limits

Remix/Handoff and v6 export review are approved; broader visual acceptance and V2 scope remain separate. Mock remains available, Live disabled and request cap exhausted. Source boards remain illustrative and do not fetch proposed fonts or generate production artwork. Firefox axe, manual screen-reader and physical-device checks remain unverified. Earlier historical Remix versions that never recorded a generation identity retain honest source-label-only provenance; no metadata is fabricated retroactively.

## 日本語の要約

保存済みの3案をRemixに接続し、4対1の組み合わせを保存・承認・書き出せるように直したで。普段のChromeでも3案を選べます。実際の承認済みv4はそのまま保持し、適用テストは独立環境で行いました。314テストと両ビルドは通過。Firefoxのaxeだけはクラッシュで未完了です。有料通信・コミット・公開はしていません。

## Simple English summary

Remix now uses saved project proposals. Four Fracture Press elements and Liquid Drafts motion can be applied, approved, exported and restored with correct source records. The real approved v4 is unchanged. All 314 tests and both builds passed. Firefox axe remains unverified because it crashes. No paid request, commit, push or deployment.
