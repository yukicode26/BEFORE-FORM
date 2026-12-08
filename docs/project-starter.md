# Project starter

Use this repository as a GitHub template for a new React website. It carries the design system, local AI instructions, Storybook MCP configuration, and quality checks. It does not contain a real client website, a message delivery service, or deployment configuration. Template creation is separate from publishing a shared npm package; keep `private: true` in `package.json`.

## Create a repository from the template

A maintainer must first review the intended template contents, commit and push the approved changes manually, then open the source repository on GitHub: **Settings → General → Template repository**. This checkbox requires admin access. No repository settings are changed by this starter work. See [GitHub's template setup instructions](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository).

On the template repository, choose **Use this template → Create a new repository**, choose an owner, name and visibility, and create it from the default branch. Do not include all branches unless you need them. See [GitHub's creation guide](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template).

A generated repository is an independent snapshot with its own Git history. It does **not** automatically receive future template changes. Review future fixes individually, apply the relevant changes manually, and rerun checks. Review asset rights and the project's licensing before distributing a client project; this repository currently has no root LICENSE file.

## Clone with GitHub Desktop

Sign in to GitHub and GitHub Desktop. On the **new** repository, choose **Code → Open with GitHub Desktop**, choose a local folder, and click **Clone**. Open that folder in your editor and open a terminal at its root, where `package.json` lives. Do not work in the original template checkout. See [GitHub's Desktop cloning guide](https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-a-repository-from-github-to-github-desktop).

## Install and start

Install Node.js 24 with its bundled npm, matching CI and `.nvmrc`. If you already use nvm, `nvm use` reads `.nvmrc`; nvm itself is optional. GitHub Desktop does not install Node.js, Codex, or a test browser. Install and authenticate the Codex CLI separately before running `codex`.

From the repository root:

```bash
node --version
npm --version
npm ci
npm exec --no -- playwright install chromium
npm run dev
```

Use the development URL printed by Vite. On Linux, install the required browser system libraries with the same command as CI:

```bash
npm exec --no -- playwright install --with-deps chromium
```

`npm ci` uses the committed `package-lock.json` and replaces an existing `node_modules` directory. Do not delete the lockfile to resolve setup problems. No environment variables or API credentials are required for the current app or examples.

In a second terminal at the same root:

```bash
npm run storybook
```

Storybook binds to `http://127.0.0.1:6006`; MCP uses `http://127.0.0.1:6006/mcp`. In a third terminal at the same root, start a fresh session:

```bash
codex
```

Review the checkout before trusting it if Codex prompts. Enter `/mcp` and confirm `storybook` exposes `docs-list`, `docs-show`, and `docs-show-story`. Enter `/skills` and confirm `website-builder` is listed. Its source is `.agents/skills/website-builder/SKILL.md`; the MCP settings are in `.codex/config.toml`. Do not copy machine-specific paths or change user-level Codex settings.

Ask Codex to list components, read Button and Dialog documentation, and read the LandingPage default story. Verify actual tool results, not just the assistant's claim that it connected. If tools are unavailable, use `docs/component-guide.md`, `src/components/index.ts`, component source and colocated stories as the documented fallback; record that limitation.

## Starter architecture

| Location | Responsibility | Normal treatment in a new website |
| --- | --- | --- |
| `src/components/` | All 16 reusable controls and layout components, styles helper, and colocated stories | Preserve APIs, accessible behaviour and tests; import via `src/components/index.ts` |
| `src/index.css` | Tailwind import, palette, semantic theme roles, typography and base styles | Customise brand tokens without removing roles |
| `src/tokens/` | Storybook demonstrations of design tokens | Preserve and use for visual checks |
| `src/examples/` | Independent composition examples and their stories | Keep demo content separate from production content |
| `src/App.tsx`, `src/App.stories.tsx` | Existing component showcase and regression story | Preserve as development references |
| `src/main.tsx` | Browser entry and global stylesheet import | When building a website, render its page here instead of the showcase |
| `src/website/` (create when needed) | Website pages, local sections, content and imported assets | Keep client work here; do not add empty folders in advance |
| `public/` | Assets served unchanged, including the favicon | Replace brand assets and remove unused assets only after checking references |
| `.storybook/`, `vite.config.ts`, `eslint.config.js`, `tsconfig*.json` | Documentation, browser tests, builds and checks | Preserve; expand test scope deliberately when adding website behaviour |
| `.github/workflows/ci.yml` | Node 24 installation, checks, browser coverage, builds and coverage artifact | Preserve; review `main` filters if the new repository uses another default branch |
| `AGENTS.md`, `.agents/skills/`, `.codex/`, `docs/` | AI workflow, local MCP and project records | Keep instructions and initialise website-specific records as below |

No new router, UI library, configuration framework, or page generator is required. For the first real page, create `src/website/HomePage.tsx` and import it from `src/main.tsx`, keeping the `src/index.css` import. Keep sections in that file until they are large enough to justify separate files. Add `src/website/content.ts` or `src/website/assets/` only when there is content to put there. Use relative imports through the shared entry point, such as `../components` from `src/website/HomePage.tsx`.

The showcase currently remains the default app so a new clone immediately demonstrates working components. Do not turn `src/examples/LandingPage.tsx` into client content: use its Section and Container composition as a reference. Existing example forms validate locally and do not deliver enquiries.

### Application logic and local reuse

Keep domain rules independent of React: for example, a feature-local `model.ts` owns validation, calculations, selectors and allowed state transitions; `storage.ts` handles external data and persistence; a provider or hook connects these to presentation. Split by responsibility when the feature needs it, not into empty layers for every page. Enforce lifecycle rules in the model as well as the UI. Validate saved data, handle valid empty data and unavailable storage, and do not silently replace unreadable snapshots.

Put pure regression tests beside that logic as `.test.ts` or `.spec.ts`. Test meaningful boundaries such as dates, amounts, filtering, invalid snapshots and prohibited transitions in the Node `logic` project. Use Storybook for visible behaviour, keyboard/focus, errors and accessibility. Derive tables, charts and totals from the same records; label units/periods and provide exact chart values. Review whether people can find actions and understand restrictions, not only whether actions work.

Meridian's filter/pagination register, chart panel, confirmation flow and dashboard shell are candidates, not shared-library additions. Keep them feature-local until a second real consumer establishes a common semantic/interaction need. Try existing composition first; promotion requires an actual reusable API, accessible behaviour, Docs/stories and relevant tests. Do not bring invoice rules into generic components.

## Customise the website

| Change | File or location | Guidance |
| --- | --- | --- |
| Brand name | Future `src/website/HomePage.tsx` or local content file, `index.html`, README | Replace visible website copy; preserve the design system's historical records |
| Package identity | `package.json` and root package entries in `package-lock.json` | Optional; keep both names consistent and keep `private: true`. Storybook's manifest adapter reads the current package name, so renaming no longer requires editing a fixed matcher |
| Colours | Website stylesheet under `src/website/` | Override the semantic tokens the brand needs using the example below |
| Typography | `src/index.css` `@theme inline` and existing text utilities | Change heading/body/caption values; add a font-family token only if a brand needs it. Use licensed fonts and retain readable sizes and line heights |
| Spacing | Parent Tailwind layouts; Container and Section | Prefer existing spacing utilities and Section spacing variants. Change Tailwind's `--spacing` token only for a deliberate system-wide scale change; review every component afterward |
| Page content and order | Future `src/website/HomePage.tsx` and optional local content file | Compose existing components and native semantic HTML; keep all essential information visible |
| Images | Future `src/website/assets/` for imported assets; `public/` for stable public URLs | Provide alt text, dimensions, compressed files and usage rights. Avoid machine-local paths |
| Browser title and metadata | `index.html` | Replace `<title>`, set the page language, and add a real description. Add sharing metadata only when the final public URL and assets are known |
| Favicon | `public/favicon.svg` and the icon link in `index.html` | Replace the image; update the link and MIME type if the format changes |

The existing `src/App.css`, React/Vite logo assets, `src/assets/hero.png`, and `public/icons.svg` are unused starter leftovers. They are retained here to avoid unrelated deletions; they are not client assets. Check references before removing them in a new project. `index.html` and the showcase still use design-system names deliberately until website customisation.

Do not change shared component APIs to solve a one-page layout need. Keep stories, keyboard behaviour, labels, validation and focus styles. Before altering shared components, follow `AGENTS.md` and update their docs, examples and relevant tests.

### Scoped brand colours

Keep the default palette and theme roles in `src/index.css`. For a new website, put optional overrides in `src/website/brand.css` and import that stylesheet alongside `src/index.css` in the app entry point. Keep the rules unlayered, like the default semantic roles. Put `data-brand="studio"` and the active `data-theme` on the same website wrapper. An explicitly themed wrapper supplies the base roles, and the two-attribute selector wins over the default single-attribute selector regardless of stylesheet load order.

```css
[data-brand="studio"][data-theme="light"] {
  --primary: #254d3b;
  --primary-foreground: #ffffff;
  --primary-hover: #19392b;
}

[data-brand="studio"][data-theme="dark"] {
  --primary: #a9d6b9;
  --primary-foreground: #0f172a;
  --primary-hover: #c4e6d0;
}
```

For example, render `<main data-brand="studio" data-theme="light" className="bg-background text-foreground">` or set the theme attribute to `dark` when the page uses dark mode. Use the existing utilities and component variants so the overrides reach primary text, controls, and hover states. The inherited `--focus-ring` already follows `--primary` on this scope. Review contrast for text, hover, and focus against all surfaces used by the page. Leave status, disabled, and other tokens on their defaults unless the design needs a change.

An explicitly themed descendant gets its own default roles unless it also carries the brand attribute. Dialog portals use the existing light or dark theme and do not inherit a website wrapper’s brand. Use the same wrapper in website-specific stories when verifying brand colours.

## Use the website-builder skill

After reading the project records, start with a concrete brief, for example:

> $website-builder Plan a local florist website with a hero, gallery, about section and enquiry form. Discover existing components, explain reuse and gaps, and propose acceptance criteria. Planning only; do not modify files.

Review the plan, then request implementation. The skill reads project context, discovers components through Storybook MCP or its local fallback, checks actual TypeScript APIs, and composes shared components. Keep page layouts in website feature code. State whether forms are demos or require a real delivery integration; a local demo must never claim that a message was sent.

## Creative direction and review

For a new website without an established direction, propose two or three concepts before full implementation. Explain composition, typography, visual rhythm, imagery, contrast and brand personality, and why each serves the audience and project objectives. A palette swap is not a distinct concept. Compare reliable available previous-project records; identify evidence gaps rather than inventing familiarity.

For example, one architecture brief could support these alternatives, subject to its audience:

| Concept | Visual decisions | Audience and objective fit |
| --- | --- | --- |
| Material journal | Quiet serif/sans hierarchy, paced image essays, tactile daylight photographs and generous pauses | Domestic clients seeking warmth and material detail |
| Civic index | Strong sans hierarchy, dense project index, plans beside contextual photographs and crisp alignment | Institutional clients comparing capability and finding evidence quickly |
| Spatial sequence | Alternating full-width frames and compact text, expressive type scale and dramatic tonal shifts | A culture-led practice seeking an immersive portfolio identity |

These are examples, not prescribed fonts, palettes or layouts. Do not make FORM & FIELD's softness, AFTER SIGNAL's experimental energy or VOID & FORM's sculptural treatment defaults. Reuse accessible behaviour and semantics while choosing brand expression for the brief.

### Visual evidence, assets and approval

Use labelled references, moodboards, annotated wireframes or lightweight prototypes when they resolve uncertainty. A hero and one representative inner-page composition may suffice for a multi-page site. Text proposals can suffice when clear. Small fixes and established directions do not require new concept rounds or expensive prototypes. Do not introduce tools or dependencies solely for this process.

Distinguish **reference only**, **candidate production asset** and **approved production asset**. Visual approval does not replace rights verification. Record source, author, licence evidence and intended use before inclusion. Plan actual image aspect ratios, subject positions, negative space and mobile crops early; avoid unrelated gallery filler and false authorship claims. Verify dimensions, loading, responsive variants and text contrast on actual crops. Use normal viewport views as well as full-page captures when capture artefacts are suspected.

Obtain the human's direction selection or refinement before full implementation. Record the decision, representative evidence and approved scope in the project's progress log. Reuse existing explicit approval; do not treat silence as approval. Independent authorised research can continue while a required decision is pending. Review later changes beyond the approved direction proportionately.

### Preserve production and freeze approved design

Before alternative exploration, record the approved production baseline using an existing commit or a file/hash snapshot plus representative screenshots. Include behaviour, assets and dependency/configuration files, not only the hero. Keep prototypes in a separate folder or worktree with a distinct preview URL; do not replace the production entry point or styles. Compare production against the baseline after exploration. Preserve uncommitted work; do not use destructive Git restoration to switch concepts.

Record each accepted, rejected or superseded concept in the existing project report or progress log: name, date, decision, reason, approved scope and evidence location. Store useful previews, rights records and screenshots in a durable project-owned location; temporary URLs/folders alone are not a handoff. For example: “A2 selected: playful packaging fits the audience; C1 rejected: too traditional; production unchanged; evidence: project review folder.” This is a record format, not a design prescription.

Direction approval authorises implementation. **Final human visual and functional approval freezes the completed design.** Continue agreed bug fixes and security maintenance within their authorised scope; avoid unsolicited redesign, extra concepts and cosmetic polish. If a later request changes the direction, show its scope/impact and get approval before changing production; explore separately while approval is pending. A scoped fix retains prior acceptance outside its impact and requires affected regression checks. Record any new human review required by that change separately from technical verification.

### Execution and correction record

Use the existing progress log, not a new tracking framework:

- Record direction approval separately from final functional and visual acceptance, including prior-reference evidence limits.
- Record start/finish and elapsed windows when known, explaining inclusion of tools, approval waits and human review. Mark missing values unrecorded; test duration is not development duration.
- Record each human design correction round's reason, affected work and outcome. Keep automated test failures/fixes and retries separate.
- Retain existing records of reused/new components, dependencies, permissions and checks. Distinguish outside-sandbox command invocations from actual human approval dialogs, and local results from remote CI.
- Record production measurements only when measured: build sizes, image payload or lab performance with route, viewport, environment and method. A local build or coverage score does not establish field performance.

Compare the actual result with the approved direction, preserve accessibility checks, and record technical verification separately from human judgement. Rerun affected checks after source changes; retain still-valid results with their original dates for documentation-only changes. Do not infer productivity savings without a controlled comparison.

## Initialise the new project's records

The inherited `docs/ROADMAP.md` and `docs/PROGRESS.md` describe the **original design system**, not verified results for the new website. This template retains them unchanged as historical evidence apart from its own ongoing phase updates.

In the new repository, before client work:

1. Copy the inherited records verbatim to `docs/template-history/ROADMAP.md` and `docs/template-history/PROGRESS.md`, creating that directory only then. These are historical snapshots; relative links inside the copies may require consulting the original root-relative context. Record the source template URL and the template commit used, if known; never guess a commit.
2. Initialise the active `docs/ROADMAP.md` and `docs/PROGRESS.md` with the website name, goals, current state and next task. Link to both snapshots and state that inherited coverage and CI results are template baselines, not fresh website results.
3. Record the new clone's commands, results and limitations, including its own GitHub Actions run. Preserve the Phase 3.3 planning-only limitations in the snapshots.

This keeps `AGENTS.md` pointing to the correct active records without confusing website progress with completed design-system phases. Do not rewrite the original template repository's history for a client project.

## Verification

During development, run focused tests for the new or changed behaviour, for example `npm test -- src/website/HomePage.stories.tsx` once that story exists. After focused checks pass, run the full verification from the repository root with dependencies and Chromium installed:

```bash
npm run lint
npm exec --no -- tsc -b
npm test
npm run test:coverage
npm run build
npm run build-storybook
npm run lint
git diff --check
```

`npm run preview` serves the production build locally. Use the browser review below on the website and its relevant Storybook stories.

The inherited baseline is 26 passing files, 68 passing tests, and coverage of 96.99% statements, 92.24% branches, 97.61% functions and 98.30% lines. Storybook previously exposed 68 stories and 21 documentation pages. Treat these as historical comparison points and explain differences rather than weakening tests.

Standard test and coverage commands run all Vitest projects: `logic` uses Node for `src/**/*.{test,spec}.ts`; `storybook` retains Chromium stories. Coverage includes `src/App.tsx` and TypeScript under `src/components/`, `src/examples/`, and `src/website/`, excluding stories, `.test.*` and `.spec.*`. See [README commands](../README.md#testing) for project selection. With no pure tests yet, a logic-only invocation fails for no tests; a full run still executes the 68 existing tests. Do not hide missing tests with `--passWithNoTests`.

After changing test infrastructure, use temporary passing/failing pure tests and stories to verify discovery and nonzero failure propagation through both standard commands. Ensure both projects run in coverage, then remove only the temporary fixtures and rerun the clean suite. Do not retain artificial tests just to raise counts.

Review `.github/workflows/ci.yml` independently: it installs Node 24, runs `npm ci`, installs Chromium and Linux libraries, runs lint, types, all-project coverage, both builds and final lint, and uploads coverage with read-only repository permissions. It does not deploy. A local pass is not a new GitHub Actions pass. Review dependency findings and follow-up conditions in [DEPENDENCY_REVIEW.md](DEPENDENCY_REVIEW.md); a green test suite does not clear an unresolved audit.

### Browser review

1. Open the website and relevant Storybook stories on their verified local URLs. At **320px, 375px, 768px, 1024px, and 1440px**, check that the document has no unintended horizontal overflow and that headings, navigation, and images remain readable. Check all supported themes. Use actual viewport views; clipped comparison frames are not production evidence.
2. Navigate with the keyboard. Verify reading and tab order, accessible names, visible focus, and that links reach their intended destinations. Check contrast for text, controls and focus indicators. For text over images, inspect the actual crop and overlay at each width.
3. Exercise empty, invalid, and valid form submissions. Check associated errors and completion feedback. A demo should indicate that submission is local.
4. Run the relevant automated browser and accessibility checks. Record the widths, themes, and interactions checked. Count a check as passed only when it ran and passed. Storybook reports accessibility violations by default; selected stories can make violations fail a test.
5. Inspect default, hover, keyboard focus, animated and reduced-motion states. Check text/graphics/decorative underlines and visible focus indicators for unintended overlap or clipping, including intermediate movement and final positions. For intricate artwork or transformed elements, add focused geometry assertions and representative screenshots; document-overflow checks alone cannot prove internal separation. Reserve space in normal flow where appropriate rather than masking a collision with overflow or opacity. Keep intended animation, focus visibility and reduced-motion behaviour intact when fixing a decorative effect.

Record **automated browser results** and **human design approval** as separate outcomes. Ask the reviewer to assess the actual page and record their decision. If browser access or review is unavailable, record it as unverified.

## Troubleshooting

### Port conflicts

Storybook uses `--exact-port` and reports an occupied port. Check the listener with `lsof -nP -iTCP:6006 -sTCP:LISTEN` on macOS, and check which checkout started it before reusing it. Stop only your own server from its terminal with Ctrl+C. If the listener belongs to another or unknown project, leave it running and use a free loopback port.

If 6006 must stay occupied, edit **only this clone's** `package.json` Storybook script to use `-p 6007` while preserving `--host 127.0.0.1 --exact-port`. Change `.codex/config.toml` to `http://127.0.0.1:6007/mcp`. Restart Storybook, then start a fresh Codex session and check `/mcp`. Restore both values together if returning to 6006. Do not expose MCP on `0.0.0.0` or modify user-level settings.

Vite prints its actual dev URL. To require a particular free local port, its existing script accepts flags:

```bash
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

### Installation or browser failures

- **Wrong Node version:** check `node --version` and switch to Node 24 before retrying `npm ci`.
- **Lockfile mismatch:** inspect the package changes and restore a consistent lockfile; do not use a new dependency install to bypass the check.
- **Registry/network error:** check connectivity, proxy and registry access, then retry. No private registry is required by the committed lockfile.
- **Missing Chromium:** rerun the browser install after a Playwright upgrade. On Linux, use `--with-deps` as above.
- **Sandbox browser launch denied:** run checks in a normal local terminal with the needed permissions; record a blocked result until they actually run. Do not skip or weaken browser tests.
- **Build chunk warnings:** report and assess them; do not suppress warnings to claim a clean build.

### Missing MCP or skill

Start Storybook from this clone first, then start a fresh Codex session from the same root. Confirm the port and `.codex/config.toml` match, and check `/mcp`. Check `/skills` and the tracked `.agents/skills/website-builder/SKILL.md`. If discovery still fails, record Codex's version and error without copying credentials into logs; use the documented local fallback while investigating. Project trust and configuration must be checked for the new clone, even if the original checkout worked.
