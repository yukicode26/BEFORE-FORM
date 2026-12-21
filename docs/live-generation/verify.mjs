import { chromium, firefox, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { MODELS, modelLimits, estimateUsd } from '../../src/website/ai/models.ts';
const require=createRequire(import.meta.url),base='http://127.0.0.1:5174',out='docs/live-generation/evidence';await mkdir(out,{recursive:true});
const fixture=JSON.parse(await readFile('docs/first-live-test/evidence/validated-directions.json','utf8'));
const legacyBackup=await readFile('docs/first-live-test/evidence/project-backup.json','utf8');
const key='before-form.projects',results=[],widths=[320,375,768,1024,1440];
const intentional=['src/main.tsx','src/website/application/application.css','src/website/application/Application.stories.tsx','src/website/fieldnotes-refined/FieldnotesRefined.tsx','src/website/ai/DirectionGeneration.tsx','src/website/ai/ai.css','src/website/ai/protocol.ts','src/website/ai/service.ts','src/website/ai/server.test.ts','src/website/ai/service.test.ts','src/website/application/model.ts','src/website/application/schema.ts','src/website/application/store.ts','src/website/application/Application.tsx','server/config.ts','server/http.ts','server/ledger.ts','server/provider.ts'];
const manifest=JSON.parse(await readFile('docs/live-generation/preservation.json','utf8'));let preserved=0;
for(const[file,hash]of Object.entries(manifest))if(!intentional.includes(file)){assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),hash,file);preserved++;}
const ledgerBefore=await readFile('.before-form/usage.json','utf8');
for(const[name,engine]of Object.entries({chromium,firefox,webkit})){
  let browser;try{browser=await engine.launch();}catch(e){results.push({browser:name,blocked:e.message});continue;}
  console.log(`${name}: no-paid fixture journeys, five widths and axe`);
  try{
    const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(15000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let posts=0,statusCalls=0,hold,reply='success',offline=false,usageRequests=0;
    const status=()=>({ready:true,token:'a'.repeat(64),mode:'mock',model:'claude-haiku-5-5',reason:'Test fixture only — no provider communication.',usage:{requests:usageRequests,maxRequests:1,estimatedUsd:usageRequests?fixture.usage.estimatedUsd:0,remainingUsd:.1-(usageRequests?fixture.usage.estimatedUsd:0),limitUsd:.1,inputTokens:usageRequests?816:0,outputTokens:usageRequests?1605:0},models:Object.keys(MODELS).map(id=>({id,...MODELS[id],...modelLimits(id),maxEstimatedUsd:estimateUsd(id,8192,4096),budgetAvailable:usageRequests<1&&estimateUsd(id,8192,4096)<=.1}))});
    // Every AI route is intercepted. The real localhost backend and Anthropic receive no generation request.
    await page.route('**/api/ai/**',async route=>{
      if(route.request().url().endsWith('/status')){statusCalls++;return offline?route.fulfill({status:503,json:{error:{code:'unavailable'}}}):route.fulfill({json:status()});}
      posts++;const request=route.request().postDataJSON();if(hold)await hold.promise;
      if(reply==='failure')return route.fulfill({status:502,json:{error:{code:'invalid_response',message:'Invalid directions'}}});
      usageRequests=1;return route.fulfill({json:{...fixture,requestId:request.requestId,mode:'live',usage:{...fixture.usage,model:request.model}}});
    });
    const b=s=>page.getByRole('button',{name:s,exact:true});
    const library=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    async function scan(view){for(const width of widths){await page.setViewportSize({width,height:1000});await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);results.push({browser:name,view,width,violations,overflow});assert.deepEqual(violations,[],`${name}/${view}/${width}`);assert.equal(overflow,false,`${name}/${view}/${width}`);if(name==='chromium'&&[375,1440].includes(width)&&['saved-proposals','proposal-comparison','applied-proposal','legacy-import'].includes(view))await page.screenshot({path:`${out}/${view}-${width}.png`,fullPage:true});}}
    await page.goto(`${base}/?concept=fieldnotes-app`);await b('Create AFTER HOURS sample').click();
    await page.getByLabel('Lock colour palette',{exact:true}).check();await b('Approve current draft').click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).projects[0].session.current.approvals.palette,key);
    const before=(await library()).projects[0];assert.equal(posts,0);assert.equal(statusCalls,0);
    await page.locator('.direction-generation summary').first().focus();await page.keyboard.press('Enter');await scan('ready');
    await b('Check local server').click();await page.getByText(status().reason,{exact:true}).waitFor();await page.getByLabel('Direction generation mode').selectOption('live');
    await page.getByLabel('Claude model').selectOption('claude-opus-5-5');assert.equal(await b('Generate three directions').isDisabled(),true);await scan('model-budget');assert.equal(posts,0);
    await page.getByLabel('Claude model').selectOption('claude-haiku-5-5');hold=Promise.withResolvers();await b('Generate three directions').click();await b('Generating three directions…').waitFor();assert.equal(await b('Generating three directions…').isDisabled(),true);await scan('generating');assert.equal(posts,1);hold.resolve();hold=undefined;
    await b('Inspect Lamplight Greenhouse').waitFor();await page.getByText(/Live AI response/).waitFor();await scan('saved-proposals');
    let project=(await library()).projects[0];assert.deepEqual(project.session,before.session);assert.equal(project.generationData.records[0].mode,'live');assert.equal(project.generationData.records[0].usage.inputTokens,816);
    await page.reload();await b('Inspect Lamplight Greenhouse').waitFor();assert.equal(posts,1);assert.equal(await page.getByLabel('Direction generation mode').inputValue(),'mock');
    await b('Inspect Field Notes Studio').click();await scan('proposal-comparison');await b('Apply selected proposal').click();await page.getByRole('dialog').getByRole('button',{name:'Keep current direction',exact:true}).click();assert.deepEqual((await library()).projects[0].session,before.session);
    await b('Apply selected proposal').click();await page.getByRole('dialog').getByRole('button',{name:'Apply unlocked elements',exact:true}).click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).projects[0].generationData.applications.length===1,key);
    project=(await library()).projects[0];assert.deepEqual(project.session.current.decisions.palette,before.session.current.decisions.palette);assert.equal(project.session.current.approvals.palette,true);assert.equal(project.session.current.approvals.typography,false);assert.equal(project.session.current.decisions.typography.source,'Field Notes Studio');await scan('applied-proposal');
    await b('Generate three directions').click();await b('Cancel generation').click();await page.locator('.generation-phase').filter({hasText:/Cancelled/}).waitFor();await scan('cancelled');
    usageRequests=0;await b('Check local server').click();await page.getByText(status().reason,{exact:true}).waitFor();await page.getByLabel('Direction generation mode').selectOption('live');reply='failure';const unchanged=(await library()).projects[0].session;await b('Generate three directions').click();await page.locator('.generation-phase').filter({hasText:/Failed/}).waitFor();await scan('failed');assert.deepEqual((await library()).projects[0].session,unchanged);assert.equal(posts,2);
    usageRequests=1;await b('Check local server').click();await page.waitForFunction(()=>document.querySelector('.generation-usage').textContent.includes('1/1'));await scan('request-budget');assert.equal(await b('Generate three directions').isDisabled(),true);
    offline=true;await b('Check local server').click();await page.getByText(/Local AI server unavailable/).waitFor();await scan('api-unavailable');
    await b('Projects').click();await page.getByLabel('Restore project JSON',{exact:true}).setInputFiles({name:'stage4b.json',mimeType:'application/json',buffer:Buffer.from(legacyBackup)});await b('Inspect Night Shift Market').waitFor();await page.getByText(/Legacy saved directions: generation metadata was not recorded/).waitFor();await scan('legacy-import');assert.equal(posts,2);
    assert.deepEqual(errors,[]);results.push({browser:name,journey:'passed',mockedLivePosts:posts,originalPreservedBeforeApply:true,lockedPalettePreservedAfterApply:true,reloadProposalsVisible:true,errors});await context.close();
  }finally{await browser.close();}
}
assert.equal(await readFile('.before-form/usage.json','utf8'),ledgerBefore,'Real usage ledger must not change');
await writeFile(`${out}/results.json`,JSON.stringify({preservedFiles:preserved,realLedgerUnchanged:true,results},null,2));console.log(`Complete: ${results.filter(r=>r.width).length} viewport/axe scans; ${preserved} preservation hashes; real ledger unchanged.`);
