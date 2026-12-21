# Refined Fieldnotes — readability adjustment

小さな文字だけを少し大きくしたでね。フォント、色、見出し、カラム構成と操作はそのままだよ。見た目の最終確認は人のレビュー待ちだよ。

Small text is easier to read. Font families, colours, headings and functionality are unchanged. Visual approval is pending.

- Production change: only `src/website/fieldnotes-refined/fieldnotes-refined.css`.
- Labels, provenance, captions, palette values, timestamps and secondary controls use 12px; selected descriptions previously at 12px use 13px. Existing 13–14px descriptions, main body text, display type and headings retain their sizes.
- Inherited tiny labels are overridden only inside `.refined`. Monospace labels remain monospace; Georgia and Arial families are unchanged. Caption leading and natural wrapping keep text readable. The small artwork caption stays within the clear part of its existing panel.
- Original grid columns, padding, colours and non-font declarations are retained. No React/domain/shared-component/Stage-1/dependency source was changed; 69 other source/package files match the recorded baseline hashes.

## Visual review

[Live preview](http://127.0.0.1:5174/?concept=fieldnotes-refined)

| | Before | After |
| --- | --- | --- |
| Desktop | [1440px](studio-before-1440.png) | [1440px](studio-1440.png) |
| Mobile | [375px](studio-before-375.png) | [375px](studio-375.png) |

Additional updated screenshots: [mobile remix](remix-375.png), [desktop remix](remix-1440.png), [mobile handoff](handoff-375.png), [desktop handoff](handoff-1440.png).

## Fresh verification

- Chromium: six views × 320/375/768/1024/1440px = 30 cases; no document overflow and zero axe WCAG-tagged violations, including colour contrast. Desktop/mobile Studio and mobile Remix screenshots visually inspected.
- Computed before/after checks at 375/1440px retain font families, colours, heading/display sizes and grid columns. Already readable art-direction descriptions remain 13px. Provenance changes from 10→12px; secondary control text 10–11→12px; selected descriptions 12→13px.
- Existing colours: muted text on paper **5.70:1**, on surface **6.22:1**; main ink on paper **10.98:1**. No colour adjustment needed.
- ESLint before/after builds, standalone TypeScript, application build and Storybook build passed. `npm test`: 30 files, 125 tests passed. Inherited Storybook empty-MDX-glob and generated-chunk warnings remain.
- `git diff --check` passed. Actual CI configuration remains unchanged from the previous review; no remote CI run triggered.
- Fresh Firefox/WebKit, coverage and physical-device/screen-reader runs were not repeated for this CSS-only adjustment. Prior Stage 2 results remain historical; they are not fresh passes for this change.

[Machine-readable checks](results.json). Reproduce with the existing Vite server: `node docs/fieldnotes-refined/readability/verify.mjs`. `baseline.css` and `preservation.json` are saved comparison evidence, not production styles.

One human visual correction round: improve small-text readability while preserving the design. Final visual acceptance pending. No commit, API integration, push or deployment.
