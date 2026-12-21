# BEFORE FORM

**Current status:** Project 09 MVP. Stage 8 UNWRITTEN Remix and Handoff validation is human-approved; both v6 Markdown and JSON exports were reviewed successfully. Saved AI directions now feed Remix with per-element provenance. [Validation findings and remaining V2 backlog](docs/validation/README.md). Overall visual/UX acceptance remains provisional; no redesign or V2 implementation is authorized.

[MVP release review, verification and privacy caveats](docs/release/README.md) · [Remaining UX issues](docs/validation/FINDINGS.md) · [Proposed V2 backlog](docs/validation/V2-BACKLOG.md). No push or deployment is authorized.

Every design begins somewhere. BEFORE FORM is a creative workspace for exploring directions, refining choices and handing approved decisions to developers. The approved Fieldnotes application is now the default entry.

## Run the application

Use Node.js 24 and npm:

```bash
npm ci
npm run dev
```

Open **http://127.0.0.1:5174/**. Mock Mode is a complete local demo and needs no API key or backend. Existing notebooks remain on the same origin and browser profile. Export **project JSON** to back up the complete notebook; Handoff JSON is a developer contract.

```bash
npm run build
npm run preview
```

Inspect the actual Mock-only production build at **http://127.0.0.1:4174/**. This separate port has separate browser storage. The preview server is local inspection only, not a production host. Public builds cannot use Live AI. No deployment has been performed.

[Stage 7 report, deployment plan and setup](docs/production/README.md) · [Final verification and limitations](docs/production/VERIFICATION.md) · [Roadmap](docs/ROADMAP.md) · [Progress](docs/PROGRESS.md)

Optional server-only AI development and security details are documented in [AI foundation](docs/ai-foundation/README.md). Keep Live disabled: the approved lifetime limit is consumed (2/2), USD 0.10 unchanged. Never place credentials in frontend variables or upload the repository/environment/ledger to a static host. No new paid API request is authorized.

For development archives use `/?concept=comparison`, the explicit concept URLs, `/?concept=fieldnotes-refined`, or `/?library=1`. Production ignores these archive selectors and opens Fieldnotes. All components and Storybook remain in the repository.

# Design system reference

## Project overview

A small design system built to practise creating reusable, accessible React components. It includes shared design tokens, component documentation in Storybook, and example forms that show how the components work together.

[Storybook](#storybook-and-examples) · [Component guide](docs/component-guide.md) · [Design tokens](#design-tokens) · [Testing and CI](#testing) · [Reuse](#reusing-the-components) · [AI development rules](AGENTS.md) · [Roadmap](docs/ROADMAP.md) · [Progress](docs/PROGRESS.md)

## Quick Start

Use Node.js 24 (also recorded in `.nvmrc`) and its bundled npm. From the repository root:

```bash
npm ci
npm exec --no -- playwright install chromium
npm run dev
```

In a second terminal, run `npm run storybook`. With Storybook running, open a third terminal at the same root and run `codex`; check `/mcp` and `/skills`.

- **New website starter:** follow the [project starter guide](docs/project-starter.md) for GitHub template setup, GitHub Desktop, branding, content boundaries, and verification. Fieldnotes is the default app; the development showcase remains available at `/?library=1`.
- **Design system reuse:** see [Reusing the components](#reusing-the-components) to bring the components and tokens into an existing application. This repository is private as an npm package; template use does not require publishing a package.

The starter passed separate-repository verification (Phase 3.4). Phase 4.2 refinements are implemented but await practical validation in the next independent website project. Template copies do not automatically receive later template changes.

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS v4
- Storybook
- Vitest
- Playwright

## Design tokens

Design tokens are defined in `src/index.css` and used through Tailwind CSS classes.

- **Colours:** primary, background, surface, foreground, muted, border, success, and error
- **Typography:** heading 1, heading 2, body, and caption
- **Spacing:** a simple scale demonstrated in Storybook

Open **Design Tokens** in Storybook for colour swatches, typography, spacing, radius, shadows, and keyboard focus examples. Use the **Theme** toolbar menu to preview Light and Dark. The **Focus Dark** story always shows the dark theme for testing.

The palette holds raw colours. Theme roles map those colours to utilities such as `bg-surface`, `text-primary-foreground`, and `border-input-border`. Use `border-border` for decorative outlines and `border-input-border` where a control boundary needs contrast. For status feedback, pair the status text with its matching background, such as `text-success bg-success-light`.

The app defaults to light. Set `data-theme="dark"` on the document root to switch the whole app, or on a container to theme just that area. Set `data-theme="light"` to restore light on a nested container. Radius, shadow, and spacing use Tailwind defaults. Use `rounded-lg` for controls and cards, `rounded-full` for badges, and `shadow-sm` only when a surface needs elevation.

## Reusable components

The [component guide](docs/component-guide.md) lists all sixteen shared components and shows when to use and combine them. Import them through [`src/components/index.ts`](src/components/index.ts).

## Storybook and examples

Storybook documents the design tokens, component variants, and common states. It also includes five composed examples:

- `SignupForm` shows form fields, a checkbox, a badge, and success feedback.
- `LoginForm` shows native validation, loading, success, and error states. Its Storybook stories include interaction tests.
- `ContactForm` combines Textarea, Select, RadioGroup, and Switch. The demo validates and resets locally without sending or logging the entered details.
- `SettingsPanel` demonstrates Dialog, Tabs, and Accordion. These use React Aria for interaction and the existing Tailwind theme for styling.
- `LandingPage` demonstrates Container and Section with feature cards, an Accordion FAQ, and the contact demo. Use the Viewport and Theme controls to preview it at 320, 375, 768, 1,024, and 1,440px.

Start Storybook:

```bash
npm run storybook
```

Open [local Storybook](http://127.0.0.1:6006) and choose **Components → [component] → Docs** for props, accessibility guidance, and usage examples.

Build the static Storybook site:

```bash
npm run build-storybook
```

### Storybook MCP

1. In a terminal at the repository root, run `npm run storybook` and leave it running. Restart any older Storybook process serving this checkout so it loads the current config. The script binds to `127.0.0.1:6006`, and the MCP endpoint is `http://127.0.0.1:6006/mcp`.
2. In a second terminal at the same root, run `codex` without resuming an older session. Project configuration loads only for trusted repositories. If Codex asks, review the repository and choose to trust it if appropriate.
3. Enter `/mcp` in Codex. Check that `storybook` is connected and shows `docs-list`, `docs-show`, and `docs-show-story`.
4. Ask Codex to use those native Storybook tools to list components, read Button (`components-button`) and Dialog (`components-dialog`), and read the LandingPage default story (`examples-landingpage--default`). Check that the session shows four successful tool calls.

[The project Codex config](.codex/config.toml) allows only those documentation tools. The generated shared-component snippets use the [public entry point](src/components/index.ts) and assume the example file is directly under `src/`. Adjust relative paths to match the file you are editing and check supported props in source.

If MCP is offline, continue with the [component guide](docs/component-guide.md), component source, and colocated stories. Storybook's browser Docs are also available whenever the dev server is running.

If port 6006 is occupied, stop only a process you recognise or use the [documented alternate-port steps](docs/project-starter.md#port-conflicts). Keep the server and MCP URL on loopback and point Codex at the same port.

## Installation and development

Use Node.js 24 with its bundled npm, matching CI. Install the versions recorded in the lockfile.

```bash
npm ci
```

The app and local examples run without environment variables or API credentials.

Start the Vite development server:

```bash
npm run dev
```

Other useful commands:

```bash
npm run build
npm run lint
npm run preview
```

## Testing

Vitest runs pure TypeScript tests in the Node-based `logic` project and Storybook interaction tests in Chromium through Playwright. Put pure tests in `src/**/*.test.ts` or `src/**/*.spec.ts`; keep DOM interactions in stories. Install the browser once per Playwright version. On Linux, add `--with-deps` if system libraries are missing.

```bash
npm exec --no -- playwright install chromium
```

Run all test projects (also used by CI coverage):

```bash
npm test
```

Run one project when developing:

```bash
npm test -- --project=logic
npm test -- --project=storybook
```

The starter has no permanent pure logic tests yet. A logic-only run exits nonzero when none exist; the full run still executes the existing browser suite. Do not use `--passWithNoTests` to hide missing tests.

Run only the `LoginForm` stories:

```bash
npm test -- src/examples/LoginForm.stories.tsx
```

Measure coverage for app, component, example, and website code:

```bash
npm run test:coverage
```

Coverage combines both projects and excludes stories, `.test.*` and `.spec.*` files. See the [starter guide](docs/project-starter.md#application-logic-and-local-reuse) for separating business rules from UI.

The `LoginForm` tests cover native validation, the built-in demo login, loading, submission feedback, and duplicate-submit protection.

### Continuous integration

[GitHub Actions CI](.github/workflows/ci.yml) runs on pushes and pull requests to `main` and can be started manually from the Actions tab. It uses Node.js 24, caches npm downloads using the lockfile, and installs Chromium and its system libraries on Ubuntu. The job uses read-only repository permissions and retains generated coverage reports for seven days. Deployment is outside this workflow.

With dependencies and Chromium installed, run the same checks locally.

```bash
npm run lint
npm exec --no -- tsc -b
npm run test:coverage
npm run build
npm run build-storybook
npm run lint
```

Open `coverage/index.html` for the report. Use the [browser review checklist](docs/project-starter.md#browser-review) for interactive or visual changes.

## Reusing the components

Use this repository as a starting point or bring the component source and shared helpers into another React TypeScript project. The package is private and components are imported from source.

1. Use React 19, React DOM 19, and Tailwind CSS v4. With Vite, register `@tailwindcss/vite`. Dialog, Tabs, and Accordion also need `react-aria-components`. Check the versions in [package.json](package.json).
2. Import [`src/index.css`](src/index.css) once in the app entry point. It imports Tailwind and defines theme tokens and base styles. Keep the component files in Tailwind's scan paths. Set `data-theme="dark"` on the document root or a section of the app for dark mode.
3. Import from [`src/components/index.ts`](src/components/index.ts), for example `import { Button, Container } from './components'` in a file under `src/`. Use the [component guide](docs/component-guide.md) for accessible composition.
4. To keep the demos and browser checks, bring over the [Storybook configuration](.storybook/main.ts) and the Storybook, Vitest, and Playwright dev tooling. Start `npm run storybook` and run the verification commands above.

The forms are local demos. Storybook and Vitest currently exercise Chromium. Check your host app's target browsers, keyboard and assistive technology behaviour, and theme overrides before release.

## AI agent guidance

Read [AGENTS.md](AGENTS.md) before making changes. It links to the component guide and the verification workflow.

### Website builder skill

From the repository root, start a fresh `codex` session and use `/skills` to find [`website-builder`](.agents/skills/website-builder/SKILL.md). Invoke it explicitly with `$website-builder`. For new designs, follow the [creative-direction review](docs/project-starter.md#creative-direction-and-review) before full implementation. Codex can also select it for website creation, page implementation, or substantial UI work.

Use these plan-only or read-only prompts in separate fresh sessions to verify selection. For the offline case, use a session without a Storybook MCP connection.

| Case | Example prompt |
| --- | --- |
| Explicit invocation | `$website-builder Plan a bakery landing page for local customers. List the components and acceptance criteria. Keep this plan-only.` |
| Automatic selection | `Plan a substantial redesign of our pricing page for first-time buyers. Propose the responsive layout and reusable components. Keep this plan-only.` |
| MCP unavailable | `Storybook MCP is offline. Plan a responsive contact page using the component guide and TypeScript source. Keep this plan-only.` |
| Outside skill scope | `Explain the cause of a typo in this existing form's validation message. Keep this read-only.` |

Confirm that Codex discovers the skill and uses it when explicitly invoked. For automatic selection, confirm which skill Codex loads. The offline prompt should use local references, and the small bug question should stay outside the website-builder workflow.

## Project structure

```text
.
├── .agents/skills/         # Repository-scoped Codex skills
├── .codex/                 # Project-local Codex configuration
├── .github/workflows/      # Continuous integration
├── .storybook/             # Storybook configuration
├── docs/                   # Component guide, roadmap, and progress
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable components and their stories
│   ├── examples/           # Form, settings, and layout demos
│   ├── tokens/             # Design token stories
│   ├── App.tsx             # Local component showcase
│   ├── index.css           # Tailwind setup and design tokens
│   └── main.tsx            # Application entry point
├── AGENTS.md               # Instructions for AI coding agents
├── package.json            # Scripts and dependencies
└── vite.config.ts          # Vite and Vitest configuration
```
