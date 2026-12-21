// Authorized Stage 5B only: exactly one additional paid submission, never a retry.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {readFile,writeFile,mkdir,open} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {parseRefinementRequest,parseRefinementResult} from '../../src/website/ai/refinementProtocol.ts';
const out='docs/live-refinement/evidence/live';await mkdir(out,{recursive:true});
const expected=parseRefinementRequest(JSON.parse(await readFile('docs/live-refinement/request.json','utf8')));
const approved=JSON.parse(await readFile('docs/live-refinement/evidence/preflight.json','utf8'));
assert.equal(createHash('sha256').update(await readFile('docs/live-refinement/request.json')).digest('hex'),approved.requestSha256);
assert.equal(createHash('sha256').update(await readFile('.before-form/usage.json')).digest('hex'),JSON.parse(await readFile('docs/live-refinement/evidence/ledger-baseline.json','utf8')).sha256);
const report={startedAt:new Date().toISOString(),model:expected.model,budgetUsd:.1,maxInput:8192,maxOutput:4096,maxEstimatedUsd:.0028672,automaticRetries:0,paidWorkflowSubmissions:0,outcome:'not-submitted',checks:{}};
let backend,browser,page,liveStarted=false;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function localStatus(){const r=await fetch('http://127.0.0.1:8787/api/ai/status',{signal:AbortSignal.timeout(3000)});assert.equal(r.status,200);return r.json();}
try{
 // Start only after the old backend has been stopped gracefully. The existing key stays server-only.
 backend=spawn(process.execPath,['--env-file-if-exists=.env','server/index.ts'],{env:{...process.env,BEFORE_FORM_LIVE_ENABLED:'true'},stdio:['ignore','ignore','ignore']});
 for(let i=0;i<25;i++){try{const s=await localStatus();if(s.ready){liveStarted=true;break;}}catch{/* Startup polling performs GETs only. */}await delay(200);}
 const status=await localStatus();assert.equal(liveStarted,true);assert.equal(status.ready,true);assert.equal(status.model,expected.model);assert.equal(status.usage.requests,1);assert.equal(status.usage.maxRequests,2);assert.equal(status.usage.limitUsd,.1);assert.equal(status.usage.reserved,0);
 const model=status.models.find(m=>m.id===expected.model);assert.equal(model.maxInput,8192);assert.equal(model.maxOutput,4096);assert.equal(model.maxEstimatedUsd,.0028672);assert.ok(status.usage.estimatedUsd+model.maxEstimatedUsd<=.1);
 browser=await chromium.launch();const context=await browser.newContext({reducedMotion:'reduce',viewport:{width:1440,height:1000}});page=await context.newPage();page.setDefaultTimeout(15000);let posts=0;
 // Continue one validated real request only; a duplicate is blocked before reaching the backend.
 await page.route('**/api/ai/generate',async route=>{
  if(route.request().method()!=='POST')return route.abort();
  posts++;if(posts!==1)return route.fulfill({status:409,json:{error:{code:'duplicate',message:'No second submission is authorized.'}}});
  const actual=parseRefinementRequest(route.request().postDataJSON());assert.deepEqual({...actual,requestId:expected.requestId},expected);report.requestId=actual.requestId;await route.continue();
 });
 const b=n=>page.getByRole('button',{name:n,exact:true}),key='before-form.projects',project=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).projects[0],key),saved=()=>page.waitForFunction(()=>document.querySelector('.save-state')?.textContent==='Saved on this device');
 await page.goto('http://127.0.0.1:5174/?concept=fieldnotes-app&view=projects');await b('Create AFTER HOURS sample').click();await b('01 Brief').click();await page.getByLabel('Project name',{exact:true}).fill(expected.brief.name);await b('Save project context').click();await b('03 Studio').click();await page.getByLabel('Lock colour palette',{exact:true}).check();await page.getByLabel('Lock typography',{exact:true}).check();await page.getByLabel('Creative feedback',{exact:true}).fill(expected.constraints);await b('Save feedback').click();await b('Approve current draft').click();await saved();const before=await project();report.projectId=before.id;report.projectName=expected.brief.name;
 const baselineVersion=before.session.history.at(-1).id,acceptedVersion=baselineVersion+1,restoredVersion=baselineVersion+2;report.baselineVersion=baselineVersion;
 await writeFile(`${out}/before-project.json`,JSON.stringify(before,null,2)+'\n');
 await b('Regenerate unlocked').click();await page.getByLabel('Requested creative changes — English or Japanese').fill(expected.feedback);await b('Check local server').click();await page.waitForFunction(()=>!document.querySelector('option[value="live"]')?.disabled);await page.getByLabel('Direction generation mode').selectOption('live');
 // Exclusive marker and the durable 2-request server cap both prevent reusing this authorization.
 const marker=await open('.before-form/stage5b-live-attempt.json','wx',0o600);await marker.writeFile(JSON.stringify({authorizedAt:new Date().toISOString(),model:expected.model,maxAdditionalRequests:1}));await marker.close();
 const pendingResponse=page.waitForResponse(r=>r.url().endsWith('/api/ai/generate')&&r.request().method()==='POST',{timeout:75000});
 const started=performance.now();report.paidWorkflowSubmissions=1;
 await b('Propose selected changes').click();
 const response=await pendingResponse;await response.finished();report.responseTimeMs=Math.round(performance.now()-started);report.httpStatus=response.status();
 const raw=await response.json();
 if(!response.ok()){
  report.outcome='failed';report.error=raw.error;await page.locator('.refinement-status').filter({hasText:/failed|limit|incomplete|invalid|unavailable|interrupted|authentication|timed out/i}).waitFor().catch(()=>{});
 }else{
  const valid=parseRefinementResult({changes:raw.changes,rationale:raw.rationale},expected.requested);assert.equal(raw.mode,'live');assert.equal(raw.usage.model,expected.model);report.outcome='success';report.usage=raw.usage;report.generatedChanges=valid;report.checks.structuredValidation=true;
  await writeFile(`${out}/validated-response.json`,JSON.stringify({...valid,usage:raw.usage,requestId:raw.requestId,model:expected.model},null,2)+'\n');
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).projects[0].refinementData?.records.some(r=>r.status==='success'),key);await saved();const proposals=await project();assert.deepEqual(proposals.session,before.session);assert.equal(proposals.refinementData.records[0].mode,'live');report.checks.proposalDidNotOverwriteWorkingDirection=true;
  for(const k of ['artDirection','layout','motion'])await page.getByRole('region',{name:'Before and after refinement',exact:true}).getByText(valid.changes[k],{exact:true}).waitFor();
  await page.screenshot({path:`${out}/live-proposal-1440.png`,fullPage:true});await page.setViewportSize({width:375,height:1000});await page.screenshot({path:`${out}/live-proposal-375.png`,fullPage:true});await page.setViewportSize({width:1440,height:1000});
  await page.getByRole('checkbox',{name:'Accept art direction',exact:true}).uncheck();await b('Review selected changes').click();await page.getByRole('dialog',{name:'Accept these selected creative changes?'}).getByRole('button',{name:'Accept selected changes',exact:true}).click();await page.getByText(`v${acceptedVersion} · 3/5 approved · 2/5 locked`,{exact:true}).waitFor();await saved();const accepted=await project();assert.deepEqual(accepted.refinementData.records[0].accepted,['layout','motion']);for(const k of ['palette','typography','artDirection'])assert.deepEqual(accepted.session.current.decisions[k],before.session.current.decisions[k]);assert.deepEqual(accepted.session.current.locks,before.session.current.locks);assert.deepEqual(accepted.session.history.slice(0,baselineVersion),before.session.history);report.checks.lockedValuesAndSourcesPreserved=true;report.checks.unacceptedArtPreserved=true;report.acceptedVersion=acceptedVersion;
  await b('05 History').click();await b(`Inspect v${acceptedVersion}`).waitFor();await page.getByRole('heading',{name:'Accepted AI refinement · Layout, Motion',exact:true}).waitFor();await page.reload();await page.getByText(`v${acceptedVersion} · 3/5 approved · 2/5 locked`,{exact:true}).waitFor();assert.deepEqual((await project()).session,accepted.session);report.checks.reloadPassed=true;
  await b('05 History').click();await b(`Restore v${baselineVersion}`).click();await page.getByText(`v${restoredVersion} · 0/5 approved · 2/5 locked`,{exact:true}).waitFor();await saved();const restored=await project();assert.deepEqual(restored.session.current.decisions,before.session.current.decisions);assert.deepEqual(restored.session.current.locks,before.session.current.locks);assert.deepEqual(restored.session.history[acceptedVersion-1],accepted.session.history[acceptedVersion-1]);assert.equal(Object.values(restored.session.current.approvals).some(Boolean),false);report.checks.restorationPassed=true;report.checks.acceptedVersionRetained=true;report.restoredVersion=restoredVersion;
  await page.reload();await page.getByText(`v${restoredVersion} · 0/5 approved · 2/5 locked`,{exact:true}).waitFor();await b('05 History').click();await b(`Inspect v${acceptedVersion}`).waitFor();await b(`Inspect v${restoredVersion}`).waitFor();report.checks.restorationReloadPassed=true;
 }
 assert.equal(posts,1);report.backendSubmissions=posts;
 await page.getByLabel('Direction generation mode').selectOption('mock');assert.equal(await page.getByLabel('Direction generation mode').inputValue(),'mock');report.browserMode='mock';
 // Complete backup includes the genuine proposal and the acceptance/restoration snapshots.
 const finalProject=await project();await writeFile(`${out}/project-backup.json`,JSON.stringify({format:'before-form-project',schemaVersion:2,exportedAt:new Date().toISOString(),project:finalProject},null,2)+'\n');
 await page.screenshot({path:`${out}/final-history-1440.png`,fullPage:true});await page.setViewportSize({width:375,height:1000});await page.screenshot({path:`${out}/final-history-375.png`,fullPage:true});
 const after=await localStatus();assert.equal(after.usage.requests,2);assert.equal(after.usage.maxRequests,2);assert.equal(after.usage.limitUsd,.1);report.serverUsage=after.usage;
}catch{
 report.outcome=report.paidWorkflowSubmissions?(report.outcome==='success'?'response-succeeded-verification-incomplete':'failed-or-unresolved'):'preflight-failed';report.note='No retry was attempted. Review saved response and usage ledger before further action.';
 if(page){
  await page.getByLabel('Direction generation mode').selectOption('mock').then(()=>{report.browserMode='mock';}).catch(()=>{});
  try{const project=await page.evaluate(()=>JSON.parse(localStorage.getItem('before-form.projects'))?.projects?.[0]);if(project){await writeFile(`${out}/project-backup.json`,JSON.stringify({format:'before-form-project',schemaVersion:2,exportedAt:new Date().toISOString(),project},null,2)+'\n');report.recoveryBackupSaved=true;}}catch{/* Never repeat a paid request to recover verification artifacts. */}
 }
}finally{
 if(browser)await browser.close().catch(()=>{});
 if(backend&&backend.exitCode===null){backend.kill('SIGTERM');await Promise.race([new Promise(resolve=>backend.once('exit',resolve)),delay(5000)]);if(backend.exitCode===null){backend.kill('SIGKILL');report.liveCleanup='forced-stop; inspect process lock before restarting';}else report.liveCleanup='temporary Live backend stopped';}
 else report.liveCleanup='temporary Live backend is not running';
 report.finishedAt=new Date().toISOString();await writeFile(`${out}/result.json`,JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify(report));
