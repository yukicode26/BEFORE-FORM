# Regenerate unlocked — context-gate correction

日本語: 原因はAPI残高でも2項目のロックでもなく、開いていた `project7` のアイデアとDiscoverの3回答が未入力だったことです。設定を開く操作と実際の生成を分けたで。MockはLive設定やAPI残高を必要としませんが、生成にはプロジェクトの内容が必要です。

Simple English: The project had an empty idea and three empty discovery answers. The entry button now opens refinement settings even before the brief is complete. Actual generation still needs saved context. Mock works without Live Mode, a running backend or API credit.

## Observed cause and fix

Read the affected project in the human's normal Google Chrome at the existing 127.0.0.1:5174 origin through native UI. It showed project7, v3, two locks (palette/typography), an empty Brief idea and three empty Discover fields. No personal project content was filled, discarded, applied or deleted.

The Studio button inherited the legacy prototype's execution guard: `allLocked || unsaved || !contextReady`. In the persistent app this button only opens the separate refinement editor, so context completeness unnecessarily prevented access. There is no API-credit or Live condition on this button. The shared Button has no lock-icon markup; its disabled styling uses `cursor-not-allowed`.

The persistent app now blocks this entry only while its existing loading state is active or every element is locked. Frozen earlier prototypes keep their original execution guard. The refinement panel still validates saved context before generating, with explicit missing-idea/remaining-answer/pending-edit guidance and an accessible description. Existing public Button and page-local text are reused; no shared library, persistence, provider, security or budget logic changed.

Native Chrome verification after HMR: the affected Regenerate unlocked button became enabled, clicking it opened and focused the Mock refinement heading, palette/typography remained locked, and all three other elements were selected. The empty context stayed empty; v3 and the working choices remained unchanged. The page was left on that panel with actionable context guidance. No refresh, localStorage reset, sample import, new project or generation in the human's profile.

## Fresh verification

- All **262 tests / 42 files passed**. Added interaction stories for an incomplete project with exactly two locks, and Mock generation with Live disabled plus an exhausted request/budget fixture. Existing tests retained.
- ESLint, TypeScript, production build, Storybook build and final lint passed. Existing missing-MDX/chunk warnings remain. Full coverage was not rerun for this targeted fix; the earlier Stage 5 coverage is historical.
- Chromium, Firefox and WebKit: **30 fresh responsive and axe checks** (two states × five widths × three engines), zero axe violations/overflow. This targeted English-output journey passed axe in Firefox; the separate earlier Japanese-journey axe crash is still unresolved.
- Each isolated browser creates an empty fictional project, locks exactly palette/typography, opens refinement by keyboard, sees missing-context guidance, enters/saves a complete fictional brief/discovery, then generates Mock proposals with an unavailable backend and again with zero remaining credit plus an exhausted request cap. Both proposals preserve the working direction/locks, record only artDirection/layout/motion changes, and issue **zero AI generation POSTs**. All-locked controls remain disabled.
- Isolated fixture status reads do not change the real budget. Real usage ledger bytes remain unchanged; Live remains disabled, budget USD 0.10 and lifetime requests 1/1 unchanged. No paid calls, budget/config changes, commit, push or deployment.
- Final exact-key/build/private-URL checks use the existing security scan. No actual credential is printed. No remote CI or new manual screen-reader sweep claimed.

Evidence: [browser results](evidence/button-fix/results.json), [desktop](evidence/button-fix/mock-without-credit-1440.png), [mobile](evidence/button-fix/mock-without-credit-375.png). Reproduce with `node docs/creative-intelligence/verify-button.mjs`; all AI routes are intercepted in fresh isolated contexts. Local logs: `/private/tmp/before-form-5-button-tests.log` and `/private/tmp/before-form-5-button-browser.log`.

Changed: `FieldnotesRefined.tsx`, `RefinementPanel.tsx`, `RefinementPanel.stories.tsx`; new targeted browser script/evidence and this report; progress/roadmap and report links. Execution permission was used for local test sockets/browser processes. No failed fresh check in this fix; no dependencies installed. Investigation start time unrecorded; tests began 19 December 2026 at 08:12:57 AEDT, completion around 08:16 AEDT. This is a functional bug correction, not human visual acceptance.

## Use the existing project

Open Brief and enter the idea, then complete all three Discover answers and choose **Save project context**. Return to Studio → **Regenerate unlocked**, keep **Mock**, add requested changes, then **Propose selected changes**. No Live connection or credit is needed. No sample text is silently inserted into the human's saved project.
