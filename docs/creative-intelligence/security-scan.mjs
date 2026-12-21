import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

// Read the local credential only for exact-byte detection. Never emit its value.
const env = parseEnv(await readFile('.env', 'utf8'));
const secret = env.ANTHROPIC_API_KEY?.trim();
assert.ok(secret && secret.length > 20, 'Server credential is missing.');
assert.equal(env.BEFORE_FORM_LIVE_ENABLED, 'false');
assert.equal(Number(env.BEFORE_FORM_BUDGET_USD), 0.1);
assert.equal(Number(env.BEFORE_FORM_MAX_REQUESTS), 1);
assert.equal(Number(env.BEFORE_FORM_MAX_CONCURRENT), 1);
assert.equal((await stat('.env')).mode & 0o777, 0o600);
execFileSync('git', ['check-ignore', '--quiet', '.env']);
execFileSync('git', ['check-ignore', '--quiet', '.before-form/usage.json']);
let scanned = 0;
async function scan(path) {
  const s = await stat(path);
  if (s.isDirectory()) {
    for (const entry of await readdir(path)) await scan(`${path}/${entry}`);
  } else {
    const data = await readFile(path);
    assert.ok(!data.includes(Buffer.from(secret)), 'Credential detected in a local artifact.');
    scanned++;
  }
}
for (const root of ['src', 'server', 'docs', 'dist', 'storybook-static']) await scan(root);
await scan('/private/tmp/before-form-5-quality.log');
await scan('/private/tmp/before-form-5-tests.log');
await scan('/private/tmp/before-form-5-browser.log');
const baseline = JSON.parse(await readFile('docs/creative-intelligence/evidence/ledger-baseline.json', 'utf8'));
assert.equal(createHash('sha256').update(await readFile('.before-form/usage.json')).digest('hex'), baseline.sha256);
const r = await fetch('http://127.0.0.1:8787/api/ai/status');
const status = await r.json();
assert.equal(r.status, 200);
assert.equal(status.mode, 'mock');
assert.equal(status.ready, false);
assert.equal(status.usage.requests, 1);
assert.equal(status.usage.maxRequests, 1);
assert.equal(status.usage.limitUsd, 0.1);
assert.equal(status.usage.estimatedUsd, 0.0008841);
assert.ok(!JSON.stringify(status).includes(secret), 'Credential detected in status response.');
const bundleFiles = (await readdir('dist/assets')).filter(name => name.endsWith('.js'));
for (const name of bundleFiles) {
  const source = await readFile(`dist/assets/${name}`, 'utf8');
  for (const marker of ['ANTHROPIC_API_KEY', 'api.anthropic.com', 'dangerouslyAllowBrowser']) assert.ok(!source.includes(marker), 'Unexpected server-only marker in the frontend build.');
}
const privatePaths = [];
for (const path of ['/.env', '/.env?raw', '/.before-form/usage.json', '/.before-form/usage.json?raw', '/server/config.ts', '/server/provider.ts?raw']) {
  const response = await fetch(`http://127.0.0.1:5174${path}`);
  privatePaths.push({path,status:response.status});
  await response.body?.cancel();
  assert.equal(response.status, 403);
}
const report = { frontendServerMarkers: 0, privatePaths, scannedFiles: scanned, secretMatches: 0, environmentIgnored: true, environmentMode: '0600', liveDisabled: true, realLedgerUnchanged: true, mode: status.mode, usage: status.usage };
await writeFile('docs/creative-intelligence/evidence/security.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
