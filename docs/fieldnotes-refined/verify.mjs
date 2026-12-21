import { chromium, firefox, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const base = process.argv[2] ?? 'http://127.0.0.1:5174';
const output = 'docs/fieldnotes-refined/evidence';
const widths = [320, 375, 768, 1024, 1440];
const pages = ['Brief', 'Discover', 'Studio', 'Remix', 'History', 'Handoff'];
const results = [];
await mkdir(output, { recursive: true });
const preservation = JSON.parse(await readFile('docs/fieldnotes-refined/preservation.json', 'utf8'));
for (const [file, hash] of Object.entries(preservation)) assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'), hash, `${file} changed`);
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  let browser;
  try { browser = await engine.launch(); } catch (error) { results.push({ browser: name, blocked: error.message }); continue; }
  console.log(`${name}: checking refined Fieldnotes`);
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const go = async (title) => page.getByRole('button', { name: `0${pages.indexOf(title) + 1} ${title}`, exact: true }).click();
    await page.goto(`${base}/?concept=fieldnotes-refined`);
    await page.getByRole('heading', { name: 'Keep what feels right.' }).waitFor();
    for (const title of pages) {
      await go(title);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 1000 });
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        results.push({ browser: name, page: title, width, overflow, violations });
        assert.equal(overflow, false, `${name}/${title}/${width} overflow`);
        assert.deepEqual(violations, [], `${name}/${title}/${width} axe`);
        if (name === 'chromium' && [375, 1440].includes(width)) await page.screenshot({ path: `${output}/${title.toLowerCase()}-${width}.png`, fullPage: true });
      }
    }
    await page.setViewportSize({ width: 375, height: 900 });
    await go('Studio');
    const palette = () => page.locator('[data-element="palette"] .element-palette');
    const art = () => page.locator('[data-element="artDirection"]>p');
    const originalPalette = await palette().textContent();
    const originalArt = await art().textContent();
    await page.getByLabel('Lock colour palette', { exact: true }).check();
    await page.getByLabel('Lock art direction', { exact: true }).check();
    await page.getByRole('button', { name: 'Regenerate unlocked', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'New draft ready' }).waitFor();
    assert.equal(await palette().textContent(), originalPalette);
    assert.equal(await art().textContent(), originalArt);
    assert.match(await page.locator('[data-element="typography"]').textContent(), /Night Garden/);
    await page.getByLabel('Simulate provider error', { exact: true }).check();
    const beforeFailure = await page.locator('.decision-sheet').textContent();
    await page.getByRole('button', { name: 'Regenerate unlocked', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Simulated provider failure' }).waitFor();
    assert.equal(await page.locator('.decision-sheet').textContent(), beforeFailure);
    await page.getByLabel('Simulate provider error', { exact: true }).uncheck();
    await page.getByRole('button', { name: 'Regenerate unlocked', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'New draft ready' }).waitFor();
    for (const label of ['typography', 'layout', 'motion']) await page.getByLabel(`Lock ${label}`, { exact: true }).check();
    assert.equal(await page.getByRole('button', { name: 'Regenerate unlocked', exact: true }).isDisabled(), true);
    await page.getByLabel('Lock typography', { exact: true }).uncheck();
    await page.getByLabel('Lock motion', { exact: true }).uncheck();
    await go('Remix');
    assert.equal(await page.getByRole('button', { name: 'Borrow colour palette from Night Garden', exact: true }).isDisabled(), true);
    await page.getByRole('button', { name: 'Borrow typography from Night Garden', exact: true }).click();
    await page.getByLabel('Motion', { exact: true }).selectOption('1');
    await page.getByText('Preview current and pending drafts', { exact: true }).click();
    if (name === 'chromium') {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({ path: `${output}/remix-pending-1440.png`, fullPage: true });
      await page.setViewportSize({ width: 375, height: 900 });
    }
    await page.getByRole('button', { name: 'Apply remix as new draft', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Remix saved' }).waitFor();
    await go('Studio');
    assert.equal(await palette().textContent(), originalPalette);
    assert.equal(await art().textContent(), originalArt);
    assert.match(await page.locator('[data-element="typography"]').textContent(), /Night Garden/);
    await page.getByLabel('Creative feedback', { exact: true }).fill('Keep opening hours clear.');
    await page.getByRole('button', { name: 'Approve current draft', exact: true }).and(page.locator(':disabled')).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Approve current draft', exact: true }).isDisabled(), true);
    await page.getByRole('button', { name: 'Save feedback', exact: true }).click();
    await page.getByRole('button', { name: 'Approve current draft', exact: true }).click();
    await go('Handoff');
    assert.equal(await page.getByRole('button', { name: 'Download approved .txt', exact: true }).isEnabled(), true);
    const exported = await page.getByLabel('Structured developer handoff', { exact: true }).innerText();
    assert.match(exported, /Keep opening hours clear/);
    assert.match(exported, /Arial Black/);
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download approved .txt', exact: true }).click();
    const download = await downloadPromise;
    assert.match(download.suggestedFilename(), /^after-hours-approved-v\d+\.txt$/);
    const downloadPath = await download.path();
    assert.equal(await readFile(downloadPath, 'utf8'), exported);
    if (name === 'chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.getByRole('button', { name: 'Copy approved handoff', exact: true }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), exported);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({ path: `${output}/handoff-approved-1440.png`, fullPage: true });
    }
    await go('History');
    const versionsBefore = await page.locator('.creative-history>li').count();
    await page.getByRole('button', { name: 'Restore v1', exact: true }).click();
    assert.equal(await page.locator('.creative-history>li').count(), versionsBefore + 1);
    await page.getByRole('heading', { name: 'Approved all current decisions', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Inspect v1', exact: true }).click();
    assert.equal(await page.locator('.history-inspector').getByText(/Not approved/).count(), 5);
    await page.locator('.history-inspector:focus').waitFor();
    if (name === 'chromium') {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({ path: `${output}/history-populated-1440.png`, fullPage: true });
      await page.setViewportSize({ width: 375, height: 1000 });
      await page.screenshot({ path: `${output}/history-populated-375.png`, fullPage: true });
    }
    await go('Handoff');
    assert.equal(await page.getByRole('button', { name: 'Download approved .txt', exact: true }).isDisabled(), true);
    await go('Brief');
    await page.getByLabel('Project name', { exact: true }).fill('AFTER HOURS — refreshed');
    await page.getByRole('button', { name: 'Save project context', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Brief saved' }).waitFor();
    await go('Discover');
    await page.getByRole('textbox').first().fill('Neighbourhood plant beginners.');
    await page.getByRole('button', { name: 'Save project context', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Brief saved' }).waitFor();
    const keyboardPage = await context.newPage();
    await keyboardPage.goto(`${base}/?concept=fieldnotes-refined`);
    await keyboardPage.getByRole('link', { name: 'Skip to workspace' }).focus();
    await keyboardPage.keyboard.press('Enter');
    assert.equal(await keyboardPage.locator('#refined-main').evaluate(el => el === document.activeElement), true);
    const lock = keyboardPage.getByLabel('Lock motion', { exact: true });
    await lock.focus();
    assert.equal(await lock.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    await keyboardPage.keyboard.press('Space');
    assert.equal(await lock.isChecked(), true);
    const animations = await keyboardPage.locator('.board-leaves i').first().evaluate(el => getComputedStyle(el).animationName);
    assert.equal(animations, 'none');
    await keyboardPage.close();
    for (const [path, heading] of [['/', 'Before the pixels,'], ['/?concept=fieldnotes', 'Three seeds. Different futures.'], ['/?concept=light-table', 'Lay it all out.'], ['/?concept=viewfinder', 'A different point of view.'], ['/?library=1', '']]) {
      await page.goto(`${base}${path}`);
      assert.equal(await page.locator('main').count() > 0, true);
      if (heading) assert.match(await page.locator('h1').innerText(), new RegExp(heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
    assert.deepEqual(errors, []);
    results.push({ browser: name, journey: 'passed', keyboard: 'passed', reducedMotion: 'passed', archiveRoutes: 'passed', copy: name === 'chromium' ? 'clipboard exact match' : 'not exercised; download exact match' });
  } finally { await browser.close(); await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2)); }
}
console.log(JSON.stringify({ cases: results.length, blocked: results.filter(r => r.blocked), preservedFiles: Object.keys(preservation).length }, null, 2));
assert.equal(results.filter(r => r.blocked).length, 0, 'Cross-browser execution incomplete');
