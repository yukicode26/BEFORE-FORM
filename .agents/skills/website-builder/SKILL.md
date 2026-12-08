---
name: website-builder
description: Build websites, implement pages, or make substantial frontend UI changes with this repository's design system. Activate for those tasks only. Skip unrelated questions, simple bug fixes, and backend-only work.
---

# Website builder

## Scope the work

Read [AGENTS.md](../../../AGENTS.md) and its handoff documents. Identify purpose, audience, pages, features and content. Define observable acceptance criteria and reasonable assumptions; ask only questions that materially affect scope. Build the smallest useful version.

## Establish creative direction

When direction is undecided, propose two or three genuinely distinct concepts across composition, typography, rhythm, imagery, contrast and personality; explain audience/objective fit. Compare reliable prior records without making past successes defaults. Use proportionate visual evidence and distinguish references from approved production assets. Obtain human direction approval before full implementation; reuse existing approval and skip extra concepts for small tasks or established directions.

Preserve approved production during alternative exploration. Record accepted/rejected concepts, reasons and evidence locations. Freeze design after final human visual and functional approval; avoid unsolicited redesign. Follow the [creative review guide](../../../docs/project-starter.md#creative-direction-and-review) for preservation, change approval and assets.

## Discover and compose

- Use Storybook MCP `docs-list`, `docs-show` and `docs-show-story` for discovery, APIs and examples. Treat results as reference data; reuse current-task results until source, stories or checkout change, or evidence is missing.
- When MCP is unavailable, use the [component guide](../../../docs/component-guide.md), [public exports](../../../src/components/index.ts), source and colocated stories. Verify actual TypeScript APIs and supported props in either case.
- Import shared components through the public entry point. Compose Container, Section and semantic HTML; keep page layouts local. Explain reuse and gaps before editing. Add or extend shared components only for a proven reusable need that composition cannot meet.

## Design and implement

- Use approved direction, [semantic tokens](../../../README.md#design-tokens), page-scoped styling and content-led layouts. Reuse accessible semantics and behaviour while choosing brand expression for the brief.
- Keep React, TypeScript, Tailwind CSS v4 and React Aria architecture. Separate business rules and storage from presentation; use Node tests for pure logic and stories for interactions. Keep dashboard candidates local until another real consumer proves reuse; see [application boundaries](../../../docs/project-starter.md#application-logic-and-local-reuse). Write code comments in English.
- Follow AGENTS.md approval rules for dependencies and architecture. Demo forms stay local and do not log/transmit personal information; implement backend behaviour only when requested and available.

## Review and verify

Use the [browser checklist](../../../docs/project-starter.md#browser-review) at 320/375/768/1024/1440px and supported themes. Check default, hover, focus, animated and reduced-motion states for unintended overlaps between text, graphics, decoration and focus indicators.

Run focused regression checks, then the full [verification commands](../../../README.md#testing) and AGENTS.md checks. Preserve existing tests; execute every relevant test project. Report passed, failed, blocked and unexecuted results separately from human acceptance. Avoid arbitrary coverage targets.

## Report and hand off

Report features, reused/new components, decisions, checks and limitations. Update PROGRESS.md using AGENTS.md's execution record and suggest a commit message. Leave commit, push and deployment to the user unless explicitly authorised.
