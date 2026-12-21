import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url);
const output = 'docs/fieldnotes-refined/typography';
const oldCSS = await readFile(`${output}/baseline.css`, 'utf8');
const results = [];
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: 'reduce' });
const views = ['brief', 'discover', 'studio', 'remix', 'history', 'handoff'];
try {
  for (const view of views) {
    await page.goto(`http://127.0.0.1:5174/?concept=fieldnotes-refined&view=${view}`);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      results.push({ view, width, overflow, violations: axe });
      assert.equal(overflow, false, `${view}/${width} overflow`);
      assert.deepEqual(axe, [], `${view}/${width} accessibility`);
      if (['studio', 'remix', 'handoff'].includes(view) && [375, 1440].includes(width)) await page.screenshot({ path: `${output}/${view}-${width}.png`, fullPage: true });
    }
  }
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('http://127.0.0.1:5174/?concept=fieldnotes-refined');
    const selectors = ['h1', '.decision-row h2', '.studio-toolbar strong', '.wordmark', '.workspace-main', '.workflow-nav', '.decision-provenance', '.decision-actions button', '.studio-toolbar p', '.decision-row>p', '.refined-meta', '.element-palette code', '.refined-studio', '[data-element="artDirection"]>p', '.board-type p', '.page-heading .eyebrow', '.decision-actions label>span'];
    const capture = () => page.evaluate(selectors => Object.fromEntries(selectors.map(selector => { const el = document.querySelector(selector); const s = getComputedStyle(el); return [selector, { font: s.fontFamily, size: s.fontSize, color: s.color, background: s.backgroundColor, grid: s.gridTemplateColumns }]; })), selectors);
    const after = await capture();
    const style = await page.evaluateHandle(() => [...document.querySelectorAll('style')].find(el => el.dataset.viteDevId?.endsWith('/fieldnotes-refined.css')));
    assert.equal(await style.evaluate(el => !!el), true);
    await style.evaluate((el, css) => { el.textContent = css; }, oldCSS);
    const before = await capture();
    for (const selector of selectors) {
      if (!['h1', '.decision-row h2', '.studio-toolbar strong'].includes(selector)) assert.equal(after[selector].font, before[selector].font, `${selector} font changed`);
      assert.equal(after[selector].color, before[selector].color, `${selector} colour changed`);
      assert.equal(after[selector].background, before[selector].background, `${selector} background changed`);
    }
    for (const selector of ['h1', '.decision-row h2', '.studio-toolbar strong', '.wordmark', '.decision-row>p', '[data-element="artDirection"]>p', '.board-type p']) assert.equal(after[selector].size, before[selector].size, `${selector} already readable size changed`);
    for (const selector of ['h1', '.decision-row h2', '.studio-toolbar strong']) assert.equal(after[selector].font, after['.workspace-main'].font, `${selector} must use the body sans-serif`);
    assert.equal(after['.page-heading .eyebrow'].size, width === 375 ? '9px' : '10px');
    for (const selector of ['.decision-provenance', '.decision-actions button', '.studio-toolbar p', '.refined-meta', '.element-palette code', '.decision-actions label>span']) assert.equal(after[selector].size, before[selector].size, `${selector} readability changed`);
    for (const selector of ['.workspace-main', '.workflow-nav', '.refined-studio']) assert.equal(after[selector].grid, before[selector].grid);
    results.push({ width, before, after });
    await page.screenshot({ path: `${output}/studio-before-${width}.png`, fullPage: true });
  }
  const manifest = JSON.parse(await readFile(`${output}/preservation.json`, 'utf8'));
  for (const [file, expected] of Object.entries(manifest)) assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'), expected, `${file} changed`);
  console.log(JSON.stringify({ viewportCases: 30, typographyComparisons: 2, preservedSourceFiles: Object.keys(manifest).length }));
} finally { await browser.close(); await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2)); }
