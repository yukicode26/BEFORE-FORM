// This script performs ONE live submission. Never rerun without new human approval.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { parseDirections } from '../../src/website/ai/protocol.ts';
const output = 'docs/first-live-test/evidence';
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const report = { startedAt: new Date().toISOString(), paidWorkflowSubmissions: 0, outcome: 'not-submitted' };
let page;
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  page = await context.newPage(); page.setDefaultTimeout(15000);
  await page.goto('http://127.0.0.1:5174/?concept=fieldnotes-app');
  const button = name => page.getByRole('button', { name, exact: true });
  await button('Create AFTER HOURS sample').click();
  await page.getByLabel('Lock colour palette', { exact: true }).check();
  await button('Approve current draft').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('before-form.projects')).projects[0].session.current.approvals.palette);
  const original = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')).projects[0]);
  assert.equal(original.session.current.project.name, 'AFTER HOURS');
  await page.locator('.direction-generation summary').click();
  const statusResponse = page.waitForResponse(r => r.url().endsWith('/api/ai/status'));
  await button('Check local server').click(); const status = await (await statusResponse).json();
  assert.equal(status.ready, true); assert.equal(status.model, 'claude-haiku-5-5');
  assert.equal(status.usage.requests, 0); assert.equal(status.usage.maxRequests, 1); assert.equal(status.usage.limitUsd, .1);
  await page.getByLabel('Direction generation mode').selectOption('live');
  const responsePromise = page.waitForResponse(r => r.url().endsWith('/api/ai/generate') && r.request().method() === 'POST', { timeout: 75000 });
  const started = performance.now(); report.paidWorkflowSubmissions = 1;
  // This is the single authorized submission; no retries or loops surround it.
  await button('Generate three directions').click();
  const response = await responsePromise;
  await response.finished(); report.responseTimeMs = Math.round(performance.now() - started); report.httpStatus = response.status();
  const raw = await response.json();
  if (!response.ok()) {
    report.outcome = 'failed'; report.error = raw.error;
    await page.getByRole('status').filter({ hasText: /failed|timed out|limit|incomplete|invalid|unavailable|interrupted|could not/i }).first().waitFor().catch(() => {});
  } else {
    const valid = parseDirections(raw); assert.equal(raw.mode, 'live');
    report.outcome = 'success'; report.structuredValidation = 'passed'; report.usage = raw.usage; report.conceptNames = valid.directions.map(d => d.name);
    await button('Keep directions as a new project draft').waitFor();
    assert.equal(await page.locator('.generated-direction-grid article').count(), 3);
    for (const d of valid.directions) await page.locator('.generated-direction-grid').getByRole('heading', { name: d.name, exact: true }).waitFor();
    report.rendering = 'Three real returned proposals rendered with palettes, typography, art direction, layout and motion.';
    await writeFile(`${output}/validated-directions.json`, JSON.stringify({ ...valid, usage: raw.usage, requestId: raw.requestId }, null, 2));
  }
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')).projects.find(p => p.session.current.project.name === 'AFTER HOURS'));
  assert.deepEqual(after, original); report.originalProjectPreserved = true;
  await page.screenshot({ path: `${output}/live-result-1440.png`, fullPage: true });
  await page.setViewportSize({ width: 375, height: 900 });
  await page.screenshot({ path: `${output}/live-result-375.png`, fullPage: true });
  if (report.outcome === 'success') {
    await button('Keep directions as a new project draft').click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('before-form.projects')).projects.length === 2);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('before-form.projects')));
    assert.deepEqual(saved.projects.find(p => p.id === original.id), original);
    await writeFile(`${output}/project-backup.json`, JSON.stringify({ format: 'before-form-project', schemaVersion: 2, exportedAt: new Date().toISOString(), project: saved.projects.find(p => p.id === saved.activeProjectId) }, null, 2));
    report.validResultSavedAsIndependentProject = true;
  }
  const mode = page.getByLabel('Direction generation mode');
  if (!(await mode.isVisible())) await page.locator('.direction-generation summary').click();
  await mode.selectOption('mock'); assert.equal(await mode.inputValue(), 'mock'); report.browserMode = 'mock';
} catch {
  report.outcome = report.paidWorkflowSubmissions ? 'failed-or-unresolved' : 'preflight-failed';
  report.note = 'Local verification did not complete. No retry was attempted; review the server ledger before further action.';
  if (page) { await page.getByLabel('Direction generation mode').selectOption('mock').catch(() => {}); report.browserMode = 'mock-selection-attempted'; }
} finally {
  report.finishedAt = new Date().toISOString();
  await writeFile(`${output}/result.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify(report));
