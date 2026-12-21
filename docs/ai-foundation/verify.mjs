import { chromium, firefox, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const base = process.argv[2] ?? 'http://127.0.0.1:5174';
const output = 'docs/ai-foundation/evidence';
await mkdir(output, { recursive: true });
const results = [], widths = [320, 375, 768, 1024, 1440];
const manifest = JSON.parse(await readFile('docs/application/preservation.json', 'utf8'));
const allowed = ['package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.node.json', '.gitignore', 'src/main.tsx', 'src/website/fieldnotes-refined/FieldnotesRefined.tsx', 'src/website/fieldnotes-refined/domain.ts', 'src/website/fieldnotes-refined/mockProvider.ts'];
let preserved = 0;
for (const [file, hash] of Object.entries(manifest)) if (!allowed.includes(file)) { assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'), hash, file); preserved++; }
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  let browser;
  try { browser = await engine.launch(); } catch (e) { results.push({ browser: name, blocked: e.message }); continue; }
  console.log(`${name}: Stage 4A integration, responsive and accessibility checks`);
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' }), page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    const requests = []; page.on('request', r => { if (r.url().includes('/api/ai')) requests.push(r.url()); });
    page.setDefaultTimeout(15000);
    const button = text => page.getByRole('button', { name: text, exact: true });
    await page.goto(`${base}/?concept=fieldnotes-app`);
    await button('Create AFTER HOURS sample').click();
    await page.getByLabel('Lock colour palette', { exact: true }).check();
    await button('Approve current draft').click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('before-form.projects')).projects[0].session.current.approvals.palette);
    const original = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')).projects[0]);
    assert.equal(requests.length, 0, 'No automatic AI or status request');
    async function scan(view) {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 1000 });
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) })));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        results.push({ browser: name, view, width, violations, overflow });
        assert.deepEqual(violations, [], `${name}/${view}/${width}`); assert.equal(overflow, false, `${name}/${view}/${width} overflow`);
        if (name === 'chromium' && [375, 1440].includes(width)) await page.screenshot({ path: `${output}/${view}-${width}.png`, fullPage: true });
      }
    }
    await scan('approved-workspace');
    const summary = page.locator('.direction-generation summary'); await summary.focus(); await page.keyboard.press('Enter');
    assert.equal(await page.getByLabel('Direction generation mode').inputValue(), 'mock');
    await button('Check local server').click(); await page.getByText('Live is disabled or the server API key is not configured.', { exact: true }).waitFor();
    assert.equal(await page.locator('option[value="live"]').isDisabled(), true);
    await scan('generation-controls');
    await button('Generate three directions').click(); await button('Keep directions as a new project draft').waitFor();
    assert.equal(await page.locator('.generated-direction-grid article').count(), 3);
    await scan('mock-proposals');
    const token = 'a'.repeat(64), liveStatus = { ready: true, mode: 'mock', token, model: 'test-claude', reason: 'Mocked server configuration for browser testing.', usage: { estimatedUsd: 0, requests: 0, limitUsd: .05, maxRequests: 3 } };
    await page.route('**/api/ai/status', route => route.fulfill({ json: liveStatus }));
    let posts = 0, fail = true;
    await page.route('**/api/ai/generate', async route => {
      posts++; const request = route.request().postDataJSON();
      if (fail) return route.fulfill({ status: 502, json: { error: { code: 'authentication', message: 'private-server-detail' } } });
      const directions = original.directions.map(d => ({ name: d.name, rationale: d.rationale, ...Object.fromEntries(Object.entries(d.decisions).map(([k, c]) => [k, c.value])) }));
      return route.fulfill({ json: { directions, requestId: request.requestId, mode: 'live', usage: { model: 'test-claude', inputTokens: 100, outputTokens: 200, estimatedUsd: .00011 } } });
    });
    await button('Check local server').click(); await page.getByText(liveStatus.reason, { exact: true }).waitFor();
    await page.getByLabel('Direction generation mode').selectOption('live');
    await button('Generate three directions').click(); await page.getByRole('status').filter({ hasText: 'Claude authentication failed' }).waitFor();
    assert.equal(posts, 1); assert.equal(await page.getByLabel('Direction generation mode').inputValue(), 'live');
    assert.equal((await page.locator('body').innerText()).includes('private-server-detail'), false);
    const unchanged = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')).projects[0]); assert.deepEqual(unchanged, original);
    await scan('live-error');
    fail = false; await button('Generate three directions').click(); await page.getByText(/Claude usage: 100 input/).waitFor(); assert.equal(posts, 2);
    await scan('validated-live-proposals');
    await button('Keep directions as a new project draft').click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('before-form.projects')).projects.length === 2);
    await page.reload();
    assert.equal(await page.getByLabel('Lock colour palette', { exact: true }).isChecked(), true);
    const library = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')));
    assert.deepEqual(library.projects.find(p => p.id === original.id), original);
    assert.equal(library.projects.find(p => p.id === library.activeProjectId).session.current.approvals.palette, false);
    assert.equal(posts, 2, 'No automatic paid request after reload');
    assert.deepEqual(errors, []);
    results.push({ browser: name, journey: 'passed', noAutomaticRequests: true, mockedLivePosts: posts, originalPreserved: true, copyRestored: true, consoleErrors: errors });
    await context.close();
  } finally { await browser.close(); }
}
await writeFile(`${output}/results.json`, JSON.stringify({ preservedFiles: preserved, results }, null, 2));
console.log(`Complete: ${results.filter(r => r.width).length} viewport/accessibility checks; ${preserved} preservation hashes.`);
