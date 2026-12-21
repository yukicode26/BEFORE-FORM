# Fieldnotes Refined — typographic balance

> **Approval recorded 17 December 2026:** the human creative director approved Stage 2 and the final typography. The design is frozen. Earlier pending-review wording below is historical. See the [Stage 3 report](../../application/README.md).

画面の見出しを既存のArialへ揃えて、飾りラベルは元の小さなサイズへ戻したでね。本文と操作ラベルの読みやすさは保っとるよ。人の見た目のレビュー待ちだよ。

Workspace headings now use the existing Arial body stack. Decorative labels are smaller again. Body text and functional labels keep their readable sizes.

## Changes

Only production change: `src/website/fieldnotes-refined/fieldnotes-refined.css`.

- App headings, section titles and related interface accents use Arial/Helvetica/sans-serif. Existing heading sizes are preserved; weight 600, restrained negative tracking and 1.12–1.25 leading distinguish headings from body text.
- “AFTER HOURS / FIELDNOTES REFINED” eyebrow returns to 10px desktop / 9px mobile. Other decorative process/category labels and artwork annotations return to their original 8–10px sizes. These repeated decorative labels do not replace readable functional labels.
- Functional source names, palettes, controls, version timestamps, approval state, session information, body text and descriptions retain the previous readable sizes.
- Creative typography specimens still show the selected direction's actual font. They are design data, not the workspace's interface headings; forcing them to Arial would misrepresent the selected decisions and handoff.
- Colours, grids, component composition, shared components, other prototypes, dependencies and all functionality are unchanged. 69 other source/package files match the saved preservation hashes.

## Review

[Live preview](http://127.0.0.1:5174/?concept=fieldnotes-refined)

| | Before | After |
| --- | --- | --- |
| Desktop | [1440px](studio-before-1440.png) | [1440px](studio-1440.png) |
| Mobile | [375px](studio-before-375.png) | [375px](studio-375.png) |

Additional views: [desktop remix](remix-1440.png), [mobile remix](remix-375.png), [desktop handoff](handoff-1440.png), [mobile handoff](handoff-375.png).

## Verification

- Fresh Chromium: six views at 320/375/768/1024/1440px, 30 cases; no document overflow and zero axe WCAG-tagged violations. Studio desktop/mobile and mobile Remix images visually inspected.
- Before/after assertions at 375/1440 verify interface headings use the body sans-serif, decorative eyebrow sizes are restored, functional-label/description sizes and creative type specimens are preserved, and colours/grid columns remain unchanged.
- `npm test`: 30 files, 125 tests passed. ESLint before/after builds, standalone TypeScript, production and Storybook builds passed. Inherited empty MDX-glob and generated-chunk warnings remain.
- Preservation: 69 other source/package files match; no JSX, domain logic, public component, dependency or other prototype changed. No new fonts or packages.
- Fresh Firefox/WebKit, coverage, physical-device and screen-reader verification were not repeated for this CSS-only pass. Actual CI workflow is unchanged; no remote run triggered.

[Machine-readable results](results.json). Reproduce with Vite on 5174: `node docs/fieldnotes-refined/typography/verify.mjs`. Baseline CSS is comparison evidence only.

This is Stage 2 human visual correction round 2. The latest explicit request to use sans-serif headings supersedes the earlier instruction to preserve Georgia interface headings. Visual acceptance remains pending. No commit, push, deployment or API integration.
