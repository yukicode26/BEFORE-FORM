# Stage 5 accepted-refinement history verification

日本語: 保存済みの `project7` は、採用先がv5でHistoryもv5です。元のスクリーンショットもv5でした。v6の消失は再現できていません。一方、AI採用が一般的なRemix名で表示される問題と、古い画面状態で新しい履歴を上書きできる欠陥を確認して修正したで。既存データの番号や内容は変えていません。

Simple English: The saved project and original screenshot both show v5. A missing v6 could not be reproduced. We fixed unclear history labels and a confirmed stale-editor overwrite defect. Existing project data was preserved exactly.

## Evidence and root-cause boundary

The usual Chrome tab was already on project7 History. Native UI showed an accepted Mock proposal from base v4, applied at v5, and History entries v1–v5 with Layout/Motion changes in v5. The exported project agreed with both panels. The human's existing 08:38 screenshot also displayed “saved as v5” and Studio v5. No stored accepted-v6 record or six-version project7 was observed. This investigation does **not** claim that a lost v6 was recovered, or that the reproduced stale-update gap caused the human's earlier observation.

Two concrete issues were confirmed:

1. `applyRefinement` reused the manual Remix merge, so accepted AI changes were titled **Made a creative remix**, making them difficult to identify. New accepted revisions now say **Accepted AI refinement · Layout, Motion**. Existing records receive that readable title from their acceptance metadata at display time; their stored summaries/snapshots/IDs are not rewritten.
2. `ProjectStore.updateCreative` unconditionally accepted a view's full session. A delayed old editor callback could replace a newer six-version session with an older five-version session, or a divergent branch, while leaving acceptance metadata behind. Two new tests failed before the fix and passed afterwards. Multi-version updates now require nondecreasing history and an unchanged existing prefix, compared structurally rather than by object-key order. Current editor updates and appending explicit restored revisions still work; initial-session import compatibility is preserved.

Applied-version provenance now reads the ID of the actual appended last revision. Studio and History already read that revision's canonical ID; no separate version counter or renumbering was introduced. App remount behavior following acceptance is retained.

The actual project was exported before and after the change. Its entire project object, including timestamps, editor drafts, original snapshots, locks, approvals, refinement metadata and history, is identical. Only export-envelope time differs. [Hash/equality observation](evidence/history-fix/actual-observation.json). User exports and the original screenshot remain in the human's Downloads; raw user project data was not copied into repository evidence. No actual project restore/application, import, storage reset or silent repair was performed.

## Fresh verification

- **269 tests / 44 files passed**, including four new domain/store regressions and three Storybook interaction stories. Existing tests unchanged.
- Coverage: statements **86.84%**, branches **84.90%**, functions **86.13%**, lines **94.81%**.
- ESLint, TypeScript, production build, Storybook build and final lint passed. Existing missing-MDX and Storybook chunk warnings remain.
- Chromium, Firefox, WebKit: each ran the complete isolated five-version fixture → accept Layout/Motion as v6 → inspect History → reload → restore v5 as v7 → reload again workflow. **60 viewport/axe checks** across 320, 375, 768, 1024 and 1440 px: zero violations or horizontal overflow. Reduced-motion contexts and keyboard controls retained. This English-output Firefox sweep passed; the prior Japanese-output axe limitation is not declared fixed.
- Exact locked palette/typography values **and provenance** remain unchanged. Unaccepted art direction and its approval remain unchanged. Only Layout/Motion change and lose approval. Existing five revisions remain exact; v6 remains after restoration creates v7; restored approvals require fresh review.
- Fresh-store reload, JSON backup validation, immediate Studio/History version agreement, existing generic-summary rendering, stale callbacks and divergent branches are covered by tests.
- Browser AI routes were blocked; no AI calls were needed. Real server usage ledger bytes remain unchanged. Live=false, budget USD 0.10, requests 1/1 and estimated use USD 0.0008841 remain unchanged. No paid requests, package changes, commits, pushes, deployment or Stage 6 work.
- Native Chrome after HMR showed project7's existing v5 as **Accepted AI refinement · Layout, Motion**, with Studio/History/provenance still referring to the same v5. The human's project was left on History.

[Browser evidence](evidence/history-fix/results.json), [summary](evidence/history-fix/summary.json), [desktop v6 history](evidence/history-fix/history-v6-1440.png), [mobile v6 history](evidence/history-fix/history-v6-375.png), [restored v7](evidence/history-fix/restored-v7-1440.png). Screenshots here are isolated fictional test projects, not altered human data.

## Files and execution record

Modified: `src/website/application/store.ts`, `Application.tsx`; `src/website/ai/refinement.ts`; `src/website/fieldnotes-refined/FieldnotesRefined.tsx`. New: `refinementHistory.fixtures.ts`, `refinementHistory.test.ts`, `RefinementHistory.stories.tsx` under `src/website/ai/`; `verify-history.mjs`, this report and safe test evidence. Progress/roadmap/report links updated. Existing public Button and history layout reused; Button Storybook docs/source consulted; no shared component, CSS, font, design or storage schema change.

Initial session start unrecorded; initial investigation around 09:11 AEDT and fresh final full tests started 09:16:52, 19 December 2026. Final documentation around 09:20. Human visual approval remains pending; this is a functional correction, not a new design direction.

Failed checks are retained honestly: the initial targeted red run had two stale-write failures and two passing acceptance/persistence tests. A first prefix guard also failed five unchanged existing tests because initial session replacement is an established API and parser/domain object property order differs. Canonical structural comparison plus initial-session compatibility resolved these failures; final 269 tests passed unchanged. No failed test was marked as a pass. Required execution permission covered local socket/browser tests; no dependency installation or Git action.

Local logs: `/private/tmp/before-form-history-regression.log` (initial red), `before-form-history-logic.log` (first compatibility failures), `before-form-history-tests.log`, `before-form-history-quality.log`, `before-form-history-browser.log`. Remote CI and manual screen-reader testing were not run. No new live API/model quality test or dependency-registry audit is claimed; existing documented dependency warnings remain.

## Code explanation

日本語: Storeが既存の履歴より古い更新を拒否し、採用時の実際の版IDを記録します。Historyはその採用記録から見出しを表示するで。過去の保存内容は書き換えません。

Simple English: The store rejects older history. Acceptance records the new revision's real ID. History uses acceptance metadata for its title without changing old saved data.
