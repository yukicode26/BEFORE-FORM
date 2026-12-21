// Read-only preservation check: no provider calls and no browser storage access.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const baseline=JSON.parse(await readFile('docs/validation/evidence/preservation-baseline.json','utf8')),changed=[];
for(const[path,hash]of Object.entries(baseline.files))if(createHash('sha256').update(await readFile(path)).digest('hex')!==hash)changed.push(path);
assert.deepEqual(changed,[]);assert.equal(createHash('sha256').update(await readFile('.before-form/usage.json')).digest('hex'),baseline.ledgerSha256);
const response=await fetch('http://127.0.0.1:8787/api/ai/status');assert.equal(response.status,200);const status=await response.json();assert.equal(status.mode,'mock');assert.equal(status.ready,false);assert.equal(status.usage.requests,2);assert.equal(status.usage.maxRequests,2);assert.equal(status.usage.limitUsd,.1);assert.equal(status.usage.reserved,0);
const report={checkedAt:new Date().toISOString(),applicationAndSharedFilesUnchanged:true,filesCompared:Object.keys(baseline.files).length,ledgerByteIdentical:true,paidRequests:0,mode:'mock',liveUnavailable:true,requests:2,maxRequests:2,budgetUsd:.1,reservations:0};
await writeFile('docs/validation/evidence/preservation.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
