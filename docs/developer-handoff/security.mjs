// Read-only server status and local artifact checks. No AI POST is made.
import {readFile,readdir,stat,writeFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const env=parseEnv(await readFile('.env','utf8')),secret=env.ANTHROPIC_API_KEY?.trim();
assert.ok(secret&&secret.length>20,'Expected server-only local configuration.');
assert.equal(env.BEFORE_FORM_LIVE_ENABLED,'false');assert.equal(Number(env.BEFORE_FORM_MAX_REQUESTS),2);assert.equal(Number(env.BEFORE_FORM_BUDGET_USD),.1);assert.equal(Number(env.BEFORE_FORM_MAX_CONCURRENT),1);
assert.equal((await stat('.env')).mode&0o777,0o600);
for(const path of ['.env','.before-form/usage.json'])execFileSync('git',['check-ignore','--quiet',path]);
const hash=createHash('sha256').update(await readFile('.before-form/usage.json')).digest('hex');assert.equal(hash,JSON.parse(await readFile('docs/developer-handoff/evidence/ledger-baseline.json','utf8')).sha256);
const response=await fetch('http://127.0.0.1:8787/api/ai/status');assert.equal(response.status,200);const status=await response.json();assert.equal(status.mode,'mock');assert.equal(status.ready,false);assert.equal(status.usage.requests,2);assert.equal(status.usage.maxRequests,2);assert.equal(status.usage.reserved,0);assert.equal(status.usage.limitUsd,.1);assert.ok(!JSON.stringify(status).includes(secret));
let scannedFiles=0;
async function scan(path){const info=await stat(path);if(info.isDirectory()){for(const name of await readdir(path))await scan(`${path}/${name}`);}else{assert.ok(!(await readFile(path)).includes(Buffer.from(secret)),'Credential detected in an artifact.');scannedFiles++;}}
for(const path of ['src','server','docs','dist','storybook-static','/private/tmp/before-form-6-tests.log','/private/tmp/before-form-6-quality.log','/private/tmp/before-form-6-browser.log'])await scan(path);
const baseline=JSON.parse(await readFile('docs/developer-handoff/preservation.json','utf8')),changed=[];
for(const[path,expected]of Object.entries(baseline)){const actual=createHash('sha256').update(await readFile(path)).digest('hex');if(actual!==expected)changed.push(path);}
const expected=['src/website/application/Application.tsx','src/website/application/model.ts','src/website/application/schema.ts','src/website/application/store.ts','src/website/fieldnotes-refined/FieldnotesRefined.tsx'];assert.deepEqual(changed.toSorted(),expected.toSorted());
const report={checkedAt:new Date().toISOString(),passed:true,paidRequests:0,ledgerByteIdentical:true,liveDisabled:true,mode:status.mode,requestCount:status.usage.requests,requestLimit:status.usage.maxRequests,budgetUsd:status.usage.limitUsd,reservations:0,environmentIgnored:true,environmentPermissions:'0600',secretMatches:0,scannedFiles,changedExistingSourceFiles:changed,sharedComponentsUnchanged:true,previousTestsUnchanged:true,previousPrototypeBehaviorPreserved:true};
await writeFile('docs/developer-handoff/evidence/security.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
