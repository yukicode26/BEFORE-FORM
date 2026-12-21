> **Current checkout: Stage 8 Remix/Handoff validation and v6 Markdown/JSON exports human-approved.** Scoped local fix commit authorized; no push/deployment/paid request. Remaining UX work is proposed V2 scope. [Review](validation/FINAL-REVIEW.md).

## Project 09 — current approval gates

- Stage 2: human-approved, including final sans-serif workspace typography and small decorative labels.
- Stage 3: human-approved by the Stage 4A instruction, 17 December 2026.
- Stage 4A: human-approved by the Stage 4B instruction on 18 December 2026; implementation preserved. [Architecture, setup and first-test procedure](ai-foundation/README.md).
- Stage 4B: human-approved in the Stage 4C instruction on 18 December 2026; the explicitly approved one-request live test succeeded; authentication, three validated/rendered directions, token usage, cost/time and original preservation verified. Live disabled again. [Result](first-live-test/RESULT.md).
- Stage 4C: human-approved in the Stage 4D instruction on 18 December 2026; actual Chrome connection failure traced to stopped Vite and fixed; Projects direct comparison, canonical restoration and corrected wordmark navigation verified in the usual browser; automatic proposal persistence/discovery, comparison and explicit locked application, three-model allowlist, generation provenance/history and usage UI implemented and preserved. [Report and checks](live-generation/README.md).
- Stage 4D: human-approved in the Stage 5 instruction; quality/security audit preserved. HTTP/accounting/token/file-access boundaries hardened; 241 tests and 285 cross-browser viewport scans passed. Two moderate dev-tool dependency entries remain; production audit zero. [Audit and limitations](ai-verification/README.md).
- Stage 5: selective proposals, English/Japanese feedback, optional Remix coherence, explicit subset acceptance, persisted provenance/history and unchanged budget controls implemented; Mock mode human-approved by the Stage 5B instruction. [Report and verification limits](creative-intelligence/README.md).
- Stage 5 follow-up: incomplete-context entry corrected; Mock verified without backend/credit, with exactly two locks. 262 tests and targeted 3-engine/5-width checks passed. [Report](creative-intelligence/BUTTON-FIX.md).
- Stage 5 history follow-up: stale editor/history protection and identifiable accepted refinements; actual project7 preserved at v5. 269 tests and 60 three-engine viewport/axe checks passed. Reported v6 disappearance not reproduced. [Investigation](creative-intelligence/HISTORY-FIX.md).
- Stage 5B: explicit single-request authorization consumed successfully. Genuine Haiku refinement, exact locks/subset acceptance, persisted v7 and restored v8 verified; result appended to usual Chrome independently. Live disabled, Mock, lifetime slots 2/2 used, USD 0.10 unchanged. [Result](live-refinement/RESULT.md).
- Stage 5B: human-approved in the Stage 6 instruction on 20 December 2026.
- Stage 6: approved-direction handoff workflow implemented; 300 tests, coverage/lint/types/both builds and 180 cross-browser responsive/axe scans passed. [Stage 6 report](developer-handoff/README.md). Final human visual/content approval is pending.
- Stage 6: human-approved in the Stage 7 instruction on 20 December 2026; Markdown and JSON exports reviewed and consistent.
- Stage 7: default Fieldnotes production entry, Mock-only public artifact, preserved development archives, startup recovery, responsive/accessibility/security verification and safe deployment documentation complete. Functionality now approved; visual/UX acceptance remains provisional under Stage 8. [Report](production/README.md).
- Stage 7: functionally approved in the Stage 8 instruction on 20 December 2026. Design/UX only provisionally accepted; current MVP remains unchanged pending real-use evidence.
- Stage 8: UNWRITTEN Remix/Handoff workflow and both v6 exports human-approved on22 December2026; original preparation remains historical. Broader visual acceptance and further research are separate. [Workflow, review and proposed V2 backlog](validation/README.md).
- Stage 8 update: explicitly authorized third lifetime Haiku request succeeded using actual UNWRITTEN v2. Three proposals persisted in usual Chrome; working choices unchanged; Live disabled/Mock restored. Human creative evaluation remains pending. [Result](validation/UNWRITTEN-LIVE-PREPARATION.md).
- Stage 8 follow-up: saved Live proposals connected to Remix and element-level export provenance; isolated apply/approve/reload/restore and314 tests verified. [Fix](validation/REMIX-SOURCES.md).
- Stage 8 approval: Remix/Handoff validation and both actual v6 exports reviewed successfully. Authorize one local `fix: integrate saved AI directions into Remix` commit with privacy/security review.
- Next: wait for push approval after the scoped local commit; V2 prioritization remains a review topic. No further paid request, Live enablement, budget/limit increase, redesign/V2 work, push or deployment is authorized.


# Development roadmap

## Current checkout — Project 09: BEFORE FORM

Stage 2, including final typography, was approved by the human creative director on 17 December 2026 and is frozen. Stage 3 — Application Foundation is human-approved: independent project management, versioned local persistence, validated JSON backups, migration/recovery and mock usage preparation. See the [Stage 3 report](application/README.md). All previous prototypes and shared components are preserved. Stages 4A–4C are human-approved; Stage 4D is human-approved and Stage 5 Mock is human-approved; Stage 5B is human-approved. Stage 6 is human-approved including export consistency. Stage 7 is functionally approved with provisional visual/UX acceptance. Stage 8 Remix/Handoff and both v6 exports are human-approved; broader UX research and final visual acceptance remain separate. Treat BEFORE FORM as an MVP and keep its design unchanged. Additional live requests, V2 implementation, commits, pushes and deployment require explicit approval. The starter roadmap below is inherited historical context.


This roadmap tracks the order of work. See [PROGRESS.md](PROGRESS.md) for the current handoff and latest verified results.

| Phase | Status | Scope or evidence |
| --- | --- | --- |
| 1 — Development Environment | Complete | React, TypeScript, Vite, Storybook, and project tooling are in place. Initial setup is recorded in `86d96cd`. |
| 2 — Design System | Complete | Design system implementation and production readiness are complete. Local verification and GitHub Actions CI passed. |
| 2.0 Design System Audit | Complete | The initial audit covered components, tokens, accessibility, and test tooling. Its findings informed 2.1–2.4. |
| 2.1 Stabilisation and Accessibility | Complete | Fixed generated-output linting, form labels and error descriptions, and signup logging (`a1ba71f`). |
| 2.2 Automated Testing | Complete | Added shared component and signup interaction checks and coverage reporting (`55fea95`). |
| 2.3 Design Token Refinement | Complete | Refined semantic tokens and contrast, added dark mode, and removed Storybook starter examples (`c0b9e51`). |
| 2.4 Component Documentation | Complete | Added shared component Autodocs and a reuse guide (`0866ed2`). |
| 2.5A Form Components | Complete | Added Textarea, Select, RadioGroup, Switch, and a local ContactForm demo (`1505785`). |
| 2.5B Interactive Components | Complete | The user confirmed [automated and manual verification](PROGRESS.md#phase-25b-verification) for Dialog, Tabs, and Accordion, including Dialog focus restoration. |
| 2.5C Layout Components | Complete | Added Container, Section, and LandingPage. Lint and both builds passed. The user verified 67 passing tests and checked all five viewport widths in both themes. See [verification results](PROGRESS.md#phase-25c-checks). |
| 2.6 Production Readiness | Complete | The user confirmed [local browser verification](PROGRESS.md#latest-verified-tests) with 26 passing files and 68 passing tests and a [successful GitHub Actions CI run](PROGRESS.md#phase-26-verification). |
| 3 — AI Development Workflow | Complete | Workflow validated through FORM & FIELD and AFTER SIGNAL website trials, including component reuse, automated checks, independent skill selection and user acceptance. See [results and limitations](PROGRESS.md#completed-workflow-validation--2026-11-28). |
| 3.1 AI Workflow Audit | Complete | Audited Codex, skills, Storybook MCP, browser tooling, and project reuse. |
| 3.2 Storybook MCP Integration | Complete | Added project-local configuration and corrected manifest imports. The user confirmed native connection, tool availability, component discovery, and documentation checks. See the [startup and troubleshooting steps](PROGRESS.md#storybook-mcp-startup-and-troubleshooting). |
| 3.3 Development Skills | Complete | Repository-scoped website-builder skill and planning-only verification passed. See [results and limitations](PROGRESS.md#phase-33-verification), including existing-session automatic selection and simulated MCP unavailability. |
| 3.4 Project Starter | Complete | Added the [starter guide](project-starter.md), Quick Start, Node version file, and package-name-independent Storybook imports. The user confirmed [local portability and successful GitHub Actions CI](PROGRESS.md#user-reported-template-verification) in `website-starter-demo`. |
| 3.5 Workflow Validation | Complete | Two website trials passed; AFTER SIGNAL verified independent automatic skill selection, SKILL.md loading, native MCP and focused testing before full testing. The user approved both designs and confirmed mobile layouts and interactions. See the [completion record](PROGRESS.md#completed-workflow-validation--2026-11-28). |
| 4 — Real Website Development | In progress | ODD BEAN and Meridian delivered and human-approved; starter refinement under final review before Contemporary Art Gallery. |
| 4.1 Website Trial — VOID & FORM | Complete — user confirmed | Revised design approved. Local project records and commit inspected; push and GitHub CI success reported by the user. |
| 4.2 Design System & Skill Refinement | Complete — practical evidence recorded | ODD BEAN and Meridian demonstrate creative review, component reuse and acceptance. Human approval and GitHub CI success are user-reported; source/reports were inspected locally. See [latest record](PROGRESS.md#approved-starter-refinement--2-december-2026). |
| 4.3 Website Trial — ODD BEAN | Complete — user confirmed | A2 retained after separate C1/C2 exploration; 77 passing tests and 98.78% lines are saved project results, not starter measurements. |
| 4.4 Application Trial — Meridian | Complete — user confirmed | Domain/storage separation, Node + Storybook testing; 109 passing tests, 95.76% lines and 66 browser assertions in saved project records. Dashboard candidates remain local. |
| 4.5 Starter Refinement | Implemented — final review pending | Design freeze/preservation, logic test project, all-project CI and targeted security maintenance. See [progress](PROGRESS.md#approved-starter-refinement--2-december-2026) and [dependency follow-up](DEPENDENCY_REVIEW.md). |
| 4.6 Contemporary Art Gallery | Planned — not started | Next independent project after human approval of starter refinement; apply the updated workflow without promoting dashboard components. |
| 5 — Development Automation | Planned | Automate repeatable checks and delivery steps. |
| 6 — Visual Customisation and AI Integration | Planned | Extend visual customisation and validate useful AI integrations. |
| 7 — Portfolio and Commercial Readiness | Planned | Prepare portfolio material and review commercial use requirements. |
