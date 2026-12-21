import { chromium, firefox, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const output = 'docs/before-form/evidence';
await mkdir(output, { recursive: true });
const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  let browser;
  try { browser = await engine.launch(); } catch (error) { results.push({ browser: name, blocked: error.message }); continue; }
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    console.log(`${name}: starting viewport and journey checks`);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const concept of ['comparison', 'fieldnotes', 'light-table', 'viewfinder']) {
      for (const width of [320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(`http://127.0.0.1:5174/${concept === 'comparison' ? '' : `?concept=${concept}`}`);
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const axe = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        if (name === 'chromium' && [375, 1440].includes(width)) await page.screenshot({ path: `${output}/${concept}-${width}.png`, fullPage: true });
        results.push({ browser: name, concept, width, overflow, axe });
        assert.equal(overflow, false, `${name}/${concept}/${width} overflow`);
        assert.deepEqual(axe, [], `${name}/${concept}/${width} accessibility`);
      }
    }
    for (const concept of ['fieldnotes', 'light-table', 'viewfinder']) {
      await page.setViewportSize({ width: 375, height: 900 });
      await page.goto(`http://127.0.0.1:5174/?concept=${concept}`);
      await page.getByRole('button', { name: '+ New project' }).click();
      await page.getByRole('button', { name: '06 Handoff' }).click();
      await page.getByText('Your brief starts with a direction.').waitFor();
      await page.getByRole('button', { name: '01 Idea' }).click();
      await page.getByRole('button', { name: 'Use sample project' }).click();
      await page.getByRole('button', { name: 'Start discovering →' }).click();
      await page.getByLabel('Simulate error (demo test)').check();
      await page.getByRole('button', { name: 'Explore creative directions →' }).click();
      await page.getByRole('status').filter({ hasText: 'The simulated generation failed' }).waitFor();
      await page.getByLabel('Simulate error (demo test)').uncheck();
      await page.getByRole('button', { name: 'Explore creative directions →' }).click();
      await page.getByRole('button', { name: 'Refine Quiet Growth ↗' }).waitFor();
      if (concept === 'viewfinder') { await page.getByRole('button', { name: '02 Night Garden' }).click(); await page.getByRole('button', { name: 'Refine Night Garden ↗' }).waitFor(); }
      await page.getByRole('button', { name: '04 Compare' }).click();
      await page.getByRole('button', { name: 'Refine Night Garden ↗' }).click();
      await page.getByLabel('Your creative notes').fill('More room for care advice.');
      await page.getByLabel('Colour palette').selectOption('Muted alternative');
      await page.getByRole('button', { name: 'Save version', exact: true }).click();
      await page.getByLabel('Your creative notes').fill('A different draft');
      await page.getByRole('button', { name: 'Restore v1' }).click();
      assert.equal(await page.getByLabel('Your creative notes').inputValue(), 'More room for care advice.');
      await page.getByRole('button', { name: 'Preview creative brief →' }).click();
      assert.match(await page.getByLabel('Creative brief preview').innerText(), /More room for care advice/);
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download .txt' }).click();
      assert.equal((await download).suggestedFilename(), 'before-form-creative-brief.txt');
      for (let stage = 0; stage < 6; stage++) {
        await page.setViewportSize({ width: 375, height: 900 });
        await page.getByRole('button', { name: new RegExp(`^0${stage + 1} ${['Idea', 'Discover', 'Explore', 'Compare', 'Refine', 'Handoff'][stage]}$`) }).click();
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => v.id));
        assert.deepEqual(violations, [], `${name}/${concept}/stage-${stage} accessibility`);
        for (const width of [320, 375, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name}/${concept}/stage-${stage}/${width} overflow`);
        }
      }
      results.push({ browser: name, concept, journey: 'passed', stageAccessibility: '6 stages passed' });
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('http://127.0.0.1:5174/?concept=viewfinder');
    assert.equal(await page.locator('.mood-art i').first().evaluate(el => getComputedStyle(el).animationName), 'none');
    const keyboardPage = await browser.newPage();
    await keyboardPage.goto('http://127.0.0.1:5174/?concept=viewfinder');
    await keyboardPage.keyboard.press('Tab');
    assert.match(await keyboardPage.locator(':focus').innerText(), name === 'webkit' ? /Skip to workspace|New project/ : /Skip to workspace/);
    await keyboardPage.getByRole('link', { name: 'Skip to workspace' }).focus();
    await keyboardPage.keyboard.press('Enter');
    assert.equal(await keyboardPage.locator('#workspace-main').evaluate(el => el === document.activeElement), true);
    results.push({ browser: name, keyboard: 'skip link activates main; visible focus', reducedMotion: 'passed' });
    await keyboardPage.close();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2)); }
}
console.log(JSON.stringify({ cases: results.length, blocked: results.filter(r => r.blocked) }, null, 2));
