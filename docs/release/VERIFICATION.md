# MVP commit verification

Resumed on 21 December 2026 after the usage-limit interruption. The requested MVP commit did not already exist: HEAD was the initial commit `37a6cc3`. No duplicate commit, history rewrite, remote operation or paid API request was made during preparation.

## Reused successful release checks

The interrupted release run completed successfully before the interruption:

- All **307 tests in 49 files** passed.
- Coverage run passed: statements **86.82%**, branches **85.44%**, functions **85.95%**, lines **95.11%**.
- ESLint, TypeScript, production build, public artifact gate, Storybook build and final lint passed.
- Actual production Mock workflow passed in Chromium, Firefox and WebKit; **255** viewport/axe checks at 320, 375, 768, 1024 and 1440px; no document overflow or reported WCAG A/AA violations in those states; zero AI operation requests.

These results were reused, not described as newly executed on resume. The 130-file Stage 8 source/config/package/CI snapshot still matches except one whitespace-only correction in `src/website/ai/protocol.ts`. This correction changes no tokens/behavior. Documentation/privacy exclusions and regenerated isolated browser evidence are the other release changes; no UI or product logic changed. The real usage-ledger bytes remain identical.

## Fresh resume checks

- Current Git log and index reviewed; target title absent before commit.
- Fresh ESLint, TypeScript, whitespace and built-artifact gate passed.
- Public artifact: six files; CSP precedes scripts and blocks connections; development archive/recorded-review markers and source maps absent; no potential credential match. Client production policy blocks status/generation/refinement before fetch; no public AI backend/proxy is introduced.
- Actual staged file bytes and reachable history blobs audited for the locally configured exact key and high-confidence token/private-key patterns. Real `.env`, usage/lock storage, private browser/HTTP records, logs, dependencies and generated builds are excluded. `.env.example` is placeholder-only and Live=false. See [Git audit](GIT-AUDIT.json).
- Source changes were not made merely to rerun old tests. The remaining UX issues and V2 backlog remain documented; **Stage 8 human validation is pending**. No user study, creative-fit verdict or final visual approval is implied by passing software checks.

## Remaining limitations and publication gate

The initial Git history and configured identity use non-noreply email metadata. A local commit uses the existing Git identity without changing user/global configuration. No email address is printed in these reports; no history is rewritten. **Before any push, review whether that metadata may be published or authorize a separate cleanup.** A clean content/credential audit is not the same as anonymous Git metadata.

Two moderate development-tool dependency entries (glob/minimatch) remain in the prior audit; production dependency audit was zero. No package install or update occurred on resume. Remote CI, deployed HTTPS/headers/cache behavior, manual screen-reader testing, physical-device coverage, Lighthouse and human Stage 8 sessions remain unexecuted. No push or deployment is authorized.

The Git audit can be rerun without modifying the working tree:

```bash
node docs/release/audit-git.mjs --check
```

The full verification commands and deployment plan remain in [Stage 7 verification](../production/VERIFICATION.md) and [production setup](../production/README.md). Local logs stay outside Git; evidence retained in the repository contains fictional test projects, not the user's browser storage or API key.
