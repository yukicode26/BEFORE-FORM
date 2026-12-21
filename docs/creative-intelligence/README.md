# Stage 5 — Creative Intelligence

Stage 5 Mock is now human-approved. [Stage 5B result](../live-refinement/RESULT.md) records the completed separately approved single Live test; human result review is pending.


Latest follow-up: [accepted-refinement history investigation and 269-test verification](HISTORY-FIX.md). Earlier results below remain historical.


Follow-up: [Regenerate unlocked context-gate fix and fresh 262-test verification](BUTTON-FIX.md). Earlier Stage 5 results below remain historical.


Stage 4D was approved by the human creative director in the Stage 5 instruction. This stage is implemented for human review; Stage 6 and further paid requests are not authorized.

日本語: ロックを保った部分変更と、Remixの統一感を整える提案を追加したで。提案は別に保存され、比較して選んだ項目だけを採用できます。既存データと承認済みのデザインは保っています。

Simple English: Request changes to selected elements, or refine a manual remix. Proposals stay separate until you accept them. Locks, previous versions and saved projects are preserved.

## Preview and review steps

<http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects>

1. Open a saved project, or create the independent AFTER HOURS sample. Use the same origin and browser as your existing notebooks.
2. In Studio, lock the elements to keep. **Regenerate unlocked** now opens **Refine selected elements** in the persistent app. Frozen earlier prototypes retain their original behavior.
3. Select the elements to propose, add English or Japanese feedback and choose the intended **Project output language**. Japanese feedback does not automatically switch English output to Japanese. The last saved refinement's language is restored when reopening the project.
4. Keep **Mock** selected. Model/mode selection and maximum Live estimates use the existing controls above. Click **Propose selected changes**. Mock examples are deterministic and do not interpret free-form feedback; they make no network request.
5. Compare **Before & proposed changes**. Preserved/locked elements, rationale, source/model and known usage are shown. Choose which proposed elements to accept, then **Review selected changes → Accept selected changes**. Alternatively, reject the proposal. Generation alone never changes the working direction.
6. Accepted choices create a new version and clear approval only for changed unlocked values. Previous versions remain in History; restoration requires fresh human approval. Approve the current saved decisions before Developer Handoff.
7. For Remix, choose source elements in the existing manual tray. **Apply remix as new draft** remains completely local. Optional **Refine this remix with AI** uses the pending mixed choices as context, without applying either the mix or its AI proposal automatically.
8. Saved refinements are available in their project under **Saved refinement**, including rejected, failed, cancelled and accepted attempts. Reopening a project with saved refinements opens the surrounding generation panel so results stay discoverable.

Screenshots: [desktop comparison](evidence/browser/mock-comparison-1440.png), [mobile comparison](evidence/browser/mock-comparison-375.png), [accepted desktop](evidence/browser/accepted-1440.png), [accepted mobile](evidence/browser/accepted-375.png), [remix coherence](evidence/browser/remix-coherence-1440.png).

## Implementation and data boundaries

- Added the `refine-direction` operation through the existing provider-independent `AIProvider<Request, Response>` interface and the same `/api/ai/generate` endpoint. Existing three-direction generation remains compatible. The official SDK transport is shared for token preflight, timeout, zero retries, response validation and usage accounting; there is no new SDK or dependency.
- A bounded request contains only the current brief/discovery answers, current or pending-remix creative values, locks, selected keys, saved constraints, requested feedback, output language, purpose, request ID and selected allowlisted model. No project history, handoff documents, unrelated projects or credentials are sent.
- The structured schema requests exactly the selected keys and a rationale. Request, patch, palette and typography parsers reject missing, invalid or unexpected fields. All-locked or empty requests are rejected before provider work. Server validation and client validation are independent.
- Application logic applies only the accepted subset and preserves every locked value **and source** exactly, even for hostile model output. The existing Remix domain merge handles changed approvals and history. Stale proposals cannot replace a newer revision or pending brief/feedback edits; they remain inspectable or rejectable.
- Existing root storage/backup schema stays at version 2. Optional **`refinementData` schema version 1** adds validated records: request ID, original project identity, base revision, exact baseline choices, request context/feedback/language, Mock/Live, model, timestamps, lifecycle, validated result/rationale, available usage, acceptance/rejection, accepted keys and applied revision. Older supported projects without this extension load unchanged. Unknown extension versions fail safely. No storage reset or destructive migration.
- Pending attempts found after reload are marked interrupted, never retried. Failed/cancelled attempts retain the current working draft. Export/import, duplication, history restoration and handoff validation retain the new extension alongside existing creative data.
- Frozen Stage 1/2 prototypes keep their original behavior. Two optional application-only callbacks route Studio and Remix into the new proposal workflow. Creative type declarations were moved into an environment-free module and re-exported through the old domain API; prior consumers remain compatible.
- Public Button, Checkbox, Dialog, Select and Textarea are reused; Button/Dialog Storybook documentation was consulted. Page-specific composition and scoped styles extend the approved notebook hierarchy. No shared component, font, dependency, colour or base layout change.

日本語のコード説明: `refinementProtocol` が要求と返答の型・項目を検証し、`refinement` がロック保持と履歴への適用を担当します。`ProjectStore` が別の提案として保存し、画面は比較と人による採用を担当するで。

Simple English code explanation: The protocol validates requests and patches. Domain logic preserves locks and applies accepted changes. The store saves separate proposals; the UI lets the human compare and decide.

## Security and cost controls

Mock remains the default. Live is disabled in the actual backend and `.env`. No paid request was made. Existing budget USD 0.10, total request limit 1 and concurrency 1 remain unchanged; the historical Stage 4B request still consumes 1/1. Usage remains USD 0.0008841 estimated (816 input / 1,605 output tokens).

Both operation types use the same durable reservation ledger, authenticated local capability boundary, allowlisted models, bounded JSON input, fixed official provider URL, token caps, timeout and zero automatic retries. The backend is bound to localhost; existing Vite private-file exclusions remain in place. Cancellation may still be billed; unknown usage retains the conservative reservation. Frontend Live failures never substitute Mock output. Every operation is initiated explicitly; no paid requests on mount/navigation/import.

The maximum estimate displayed before Live refinement uses current server/model caps, not a promise of actual billing. Estimated application costs and provider billing can differ. No key is requested, returned, logged, stored in browser data or embedded in exports. [Verification](VERIFICATION.md) includes exact-secret artifact scanning and real-ledger preservation checks.

## Proposed controlled Live test — not executed

The current 1/1 request limit blocks this test. Do not reset the ledger, change a limit or enable Live under this stage's authorization. A separate human approval must explicitly authorize one additional paid operation and any required request-cap change. The monetary budget must remain USD 0.10 unless separately approved; this implementation changes neither control.

After that separate approval only:

1. Duplicate the fictional AFTER HOURS project; keep the original unchanged. Lock palette, typography, art direction and motion. Select layout only.
2. Use Haiku 5.5 and the existing maximum input 8,192 / output 4,096 tokens. Conservative maximum estimated cost: **USD 0.0028672** using the existing verified price catalogue. Historical estimated use plus that maximum is USD 0.0037513; the current request cap still blocks execution regardless of remaining dollars.
3. Use Japanese feedback requesting a calmer layout, with English output selected. Verify the previewed request contains only necessary fictional context. The human initiates exactly one request; no retries on any failure.
4. Record authentication, response validation, model, request ID, time, tokens and estimated cost. Confirm exactly one `layout` patch, English output, rationale and four locked values/sources unchanged. Inspect before accepting; accept only layout, verify a new revision, then test restoration.
5. Disable Live again and return to Mock. Preserve the ledger and original project; stop for review. Actual provider billing must be checked separately.

## Files created or modified

New source: `creativeTypes.ts`, `refinementProtocol.ts`, `refinement.ts`, `refinementService.ts`, `RefinementPanel.tsx`, `refinement.test.ts`, `refinementServer.test.ts`, `RefinementPanel.stories.tsx` under `src/website/ai/`.

Modified source: `server/http.ts`, `server/provider.ts`; `src/website/ai/DirectionGeneration.tsx`, `ai.css`, `protocol.ts`; `src/website/application/Application.tsx`, `model.ts`, `schema.ts`, `store.ts`; `src/website/fieldnotes-refined/FieldnotesRefined.tsx`, `domain.ts`. Existing tests and shared library files are unchanged.

Documentation: this folder's reports, preservation manifest, verification/security scripts, JSON evidence and screenshots; updated `docs/PROGRESS.md` and `docs/ROADMAP.md`. Git already contained earlier-stage uncommitted/untracked work; this is a Stage 5 list, not a diff against the initial commit. No commit, push or deployment.

## Known limits

- Mock responses show deterministic English/Japanese examples; they do not understand natural-language feedback. The real refinement path is implemented and tested with injected SDK/HTTP fixtures, but has not made a paid request. Real creative quality, language adherence, latency and billing remain unverified for refinement.
- Firefox headless axe execution repeatedly crashed during the Japanese-output journey, including with colour-contrast disabled. The final run separates Firefox functional/responsive verification from its unverified axe results. Chromium and WebKit run the full axe suite. This is not claimed as a resolved Firefox/axe defect or full accessibility conformance; manual screen-reader testing remains unperformed.
- Two previously documented moderate Storybook development dependency warnings remain; no dependency/package change in Stage 5. Stage 4D production-only audit was clean, not a fresh Stage 5 registry audit. Existing missing-MDX and Storybook chunk-size warnings remain.
- No automatic cross-project merge, live partial test, public deployment/authentication, additional model verification or Stage 6 work. The local backend is not a public service.
