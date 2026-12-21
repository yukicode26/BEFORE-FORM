# Stage 6 verification — 20 December 2026

## Fresh results

| Check | Result |
| --- | --- |
| Pre-change baseline | 272 tests passed; ESLint and TypeScript passed |
| Final complete suite | **300 tests / 47 files passed** — all earlier tests retained, 22 new logic cases and 6 new Storybook interaction cases |
| Coverage | 300 passed; statements **86.85%**, branches **85.57%**, functions **86.08%**, lines **95.12%** |
| ESLint | Passed, including after both builds |
| TypeScript | `npm exec --no -- tsc -b` passed |
| Production build | Passed |
| Storybook build | Passed; existing large-chunk warning remains |
| Browser workflow | Chromium, Firefox and WebKit passed, reduced-motion contexts |
| Responsive / axe | **180 scans**, 12 states × 5 widths × 3 engines; 320, 375, 768, 1024 and 1440px; no document overflow or WCAG 2 A/AA and 2.1 AA axe violations |
| Security / preservation | Live disabled, Mock, 2/2 lifetime requests, USD 0.10 unchanged, no reservations; real ledger byte-identical; zero exact-key matches in 499 checked source/build/doc/log artifacts at final verification |
| Usual Chrome | New Stage 6 guidance and Handoff visible at canonical origin; nine saved notebooks; Stage 5B restored v8, 0 approved/2 locked, and project7 v5 retained; no creative decisions/approvals changed |
| GitHub CI | Workflow reviewed separately: Node 24, lint/types, Chromium Storybook tests with coverage, both builds, final lint. Remote execution not performed; no commit/push |

Browser states: pending, partial approval, approved full package, brief, tokens, implementation, Codex prompt, Claude prompt, JSON, unapplied feedback, restored pending draft and saved snapshots. The complete journey exercises keyboard activation, copied content, real Markdown/JSON/TXT file downloads, per-element exact values, new snapshots, deduplication, reload, changed feedback/reapproval, historical preservation, restore and full notebook backup/import. All AI routes are intercepted with an unavailable response. There were **zero AI operation requests**, including Mock generation calls, during these Handoff browser runs.

Pure tests cover withholding unapproved values, lock/approval separation, exact tokens and revision, independent approval events, missing proof, incomplete context/unapplied edits, genuine saved Stage 5B provenance, no source-label inference, restoration/reapproval, English/Japanese content, safe fences, no recursive prompts, immutable/deduplicated records, stale export rejection, mixed legacy records, duplicates, JSON backup/import, reload/project isolation, tampered payloads/versions and storage failures. Stories also cover clipboard refusal and blocked output on storage failure.

## Failures and fixes during development

- Initial type check found an unused type import; removed it.
- React lint rejected a render-callback navigation function involving focus refs. Replaced it with an existing Button element passed as the review-control slot. The default frozen prototype path is unchanged.
- Story fixture mutation lint was resolved through its adapter method. Corrected the story stylesheet import before browser execution.
- Sandboxed browser tests could not bind localhost (`EPERM`). Browser engines and local status fetch also needed outside-sandbox permissions. Reran with the required execution permissions; blocked attempts are not counted as passes.
- The first full browser script reached later revision export but lost its test-only clipboard stub after reload. Restored that stub after navigation; production clipboard failure was already correctly reported. Final complete three-engine run passed after the final Stage 6 guidance update.
- Tightened new document versions to numeric discriminants and added a regression case for string versions.

## Limits

Headless Playwright engines are local installed versions, not every OS/browser/device. The existing native Chrome profile was checked without altering creative data; the approval/export scenarios use separate contexts. Automated accessibility coverage and keyboard activation do not constitute a manual screen-reader audit. Human final visual acceptance remains pending. No paid integration, new dependency audit, third-party coding-agent execution, remote CI or deployment was performed. Existing earlier-stage dependency warnings remain documented in the Stage 4D audit; no package changed in this stage. Storybook's existing minified-chunk-size warning is non-fatal. The tool's empty MDX glob notice is non-fatal; actual TSX stories ran.

## Reproduce locally

- `npm test`
- `npm run test:coverage`
- `npm run lint`
- `npm exec --no -- tsc -b`
- `npm run build`
- `npm run build-storybook`
- `npm run lint`
- With Vite on 127.0.0.1:5174: `node docs/developer-handoff/verify.mjs` (isolated contexts, intercepted AI routes).
- With Mock-only backend on 127.0.0.1:8787: `node docs/developer-handoff/security.mjs` (local status GET and file checks only).

Do not run paid Stage 4B/5B runners. Both authorized lifetime slots are already consumed. Keep `.env` private and Live disabled.
