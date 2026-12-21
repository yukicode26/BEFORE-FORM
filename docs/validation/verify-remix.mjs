import {chromium,firefox,webkit} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),base='http://127.0.0.1:5174',key='before-form.projects';
const savedLive=process.argv.includes('--saved-live'), axeEnabled=!process.argv.includes('--skip-axe');
const out=`.before-form/remix-verification/${savedLive?'saved-live':'synthetic'}`;
await mkdir(out,{recursive:true,mode:0o700});
const ledger=await readFile('.before-form/usage.json');
let fixture;
if(savedLive)fixture={backup:JSON.parse(await readFile('.before-form/unwritten-live/project-backup.json','utf8')),response:JSON.parse(await readFile('.before-form/unwritten-live/validated-response.json','utf8'))};
const results=[];
const selected=process.argv.find(a=>a.startsWith('--browser='))?.split('=')[1];
const engines=savedLive?{chromium}:{chromium,firefox,webkit};
if(selected&&!Object.hasOwn(engines,selected))throw Error('Unsupported verification browser');
for(const [name,engine]of Object.entries(engines).filter(([name])=>!selected||selected===name)){
 const browser=await engine.launch();
 try{
  const context=await browser.newContext({reducedMotion:'reduce',acceptDownloads:true}),page=await context.newPage();page.setDefaultTimeout(15000);
  let aiRequests=0;const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/ai/**',route=>{aiRequests++;return route.abort();});
  await page.goto(`${base}/?concept=fieldnotes-app&view=projects`);
  const id=await page.evaluate(async({key,fixture})=>{
   const {remixFixture}=await import('/src/website/application/remix.fixtures.ts');
   const {encodeLibrary,parseSavedProject}=await import('/src/website/application/schema.ts');
   const {toSources}=await import('/src/website/ai/service.ts');
   const {makeProject}=await import('/src/website/application/model.ts');
   let p=remixFixture();
   if(fixture){
    p=fixture.backup.project;const response=fixture.response;
    p.generationData={schemaVersion:1,originalDirections:structuredClone(p.directions),records:[{id:response.requestId,projectId:p.id,projectName:p.session.current.project.name,brief:structuredClone(p.session.current.project),model:response.usage.model,mode:'live',startedAt:'2026-12-21T19:49:05.336Z',finishedAt:'2026-12-21T19:49:19.689Z',status:'success',directions:toSources(response),usage:response.usage,message:'Saved response replay; no provider call.'}],applications:[]};
    p=parseSavedProject(p);
   }
   // This is a new isolated Playwright context, never the user's browser storage.
   const untouched=makeProject('Preserve independent notebook',true);
   localStorage.setItem(key,encodeLibrary({schemaVersion:2,activeProjectId:p.id,projects:[p,untouched]}));return p.id;
  },{key,fixture});
  await page.goto(`${base}/?concept=fieldnotes-app&project=${id}&view=studio`);
  const b=name=>page.getByRole('button',{name,exact:true});
  const library=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const current=async()=>(await library()).projects.find(p=>p.id===id);
  const saved=()=>page.waitForFunction(()=>document.querySelector('.save-state')?.textContent==='Saved on this device');
  await b('04 Remix').click();await saved();
  const before=await current(),other=(await library()).projects.find(p=>p.id!==id);
  await page.getByLabel('Left direction',{exact:true}).selectOption({label:'Fracture Press'});
  await page.getByLabel('Right direction',{exact:true}).selectOption({label:'Liquid Drafts'});
  const names=before.generationData.records[0].directions;
  for(const label of ['colour palette','typography','art direction','layout'])await b(`Borrow ${label} from Fracture Press`).click();
  await b('Borrow motion from Liquid Drafts').focus();await page.keyboard.press('Enter');await saved();
  const pending=await current();assert.deepEqual(pending.session,before.session);
  await page.reload();await b('04 Remix').click();await saved();
  assert.equal(await page.getByLabel('Left direction',{exact:true}).inputValue(),'saved:0:0');
  assert.equal(await page.getByLabel('Right direction',{exact:true}).inputValue(),'saved:0:1');
  assert.equal(await page.getByRole('combobox',{name:'Motion',exact:true}).inputValue(),'saved:0:1');
  await b('Apply remix as new draft').click();await page.getByText('Remix saved as a new draft. Your original directions are unchanged.',{exact:true}).waitFor();await saved();
  const mixed=await current();assert.equal(mixed.session.history.length,before.session.history.length+1);
  for(const k of ['palette','typography','artDirection','layout','motion'])assert.deepEqual(mixed.session.current.decisions[k],names[k==='motion'?1:0].decisions[k]);
  assert.deepEqual(mixed.generationData.records,before.generationData.records);assert.deepEqual(mixed.directions,before.directions);assert.deepEqual(mixed.session.current.project,before.session.current.project);
  assert.deepEqual(mixed.generationData.applications.map(a=>a.elements),[['palette','typography','artDirection','layout'],['motion']]);
  async function scan(view){for(const width of [320,375,768,1024,1440]){
   await page.setViewportSize({width,height:1000});
   if(axeEnabled&&!(await page.evaluate(()=>!!window.axe)))await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
   const violations=axeEnabled?await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))):null;
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   if(axeEnabled)assert.deepEqual(violations,[],`${name}/${view}/${width}`);assert.equal(overflow,false,`${name}/${view}/${width}`);
   results.push({browser:name,view,width,violations,overflow,accessibility:axeEnabled?'passed':'not run: axe crashes Firefox in this environment'});
   if(name==='chromium'&&[375,1440].includes(width))await page.screenshot({path:`${out}/${view}-${width}.png`,fullPage:true});
  }}
  await scan('remix');
  await b('Review working draft →').click();await b('Approve current draft').click();await b('06 Handoff').click();await saved();
  assert.equal(await b('Download JSON').isEnabled(),true);const outputs={};
  for(const [label,ext]of [['Download Markdown','md'],['Download JSON','json']]){
   const download=page.waitForEvent('download');await b(label).click();const file=await download;
   outputs[ext]=await readFile(await file.path(),'utf8');await writeFile(`${out}/handoff-${name}.${ext}`,outputs[ext],{mode:0o600});await saved();
  }
  const contract=JSON.parse(outputs.json);assert.equal(contract.readiness.ready,true);assert.equal(contract.project.name,before.session.current.project.name);
  for(const d of contract.decisions){assert.deepEqual(d.value,mixed.session.current.decisions[d.element].value);assert.equal(d.source,d.element==='motion'?'Liquid Drafts':'Fracture Press');assert.equal(d.provenance.mode,'live');assert.equal(d.provenance.requestId,before.generationData.records[0].id);assert.equal(d.provenance.directionId,d.element==='motion'?'1':'0');assert.match(outputs.md,new RegExp(d.source));}
  assert(!outputs.md.includes('Quiet Growth'));assert(!outputs.json.includes('AFTER HOURS'));
  await scan('handoff');await page.reload();await b('06 Handoff').click();await saved();
  assert.equal(await page.getByLabel('Structured developer handoff',{exact:true}).innerText(),outputs.md);
  const approved=await current();assert.equal(approved.handoffs.length,1);assert.deepEqual(approved.session.current.decisions,mixed.session.current.decisions);
  await b('05 History').click();await b(`Restore v${before.session.history.length}`).click();await saved();await page.reload();await saved();
  const restored=await current();assert.deepEqual(restored.session.current.decisions,before.session.current.decisions);assert.deepEqual(restored.generationData.records,before.generationData.records);assert.deepEqual(restored.handoffs,approved.handoffs);
  assert.deepEqual((await library()).projects.find(p=>p.id!==id),other);assert.equal(aiRequests,0);assert.deepEqual(errors,[]);
  results.push({browser:name,journey:'passed',fixture:savedLive?'saved-live-replay':'synthetic',pendingReload:true,appliedReload:true,approvedExportReload:true,historyRestore:true,otherProjectUnchanged:true,aiRequests});
  await context.close();console.log(`${name}: Remix, approvals, both downloads, reload, restoration and isolation passed`);
 }finally{await browser.close();}
}
assert.deepEqual(await readFile('.before-form/usage.json'),ledger);
await writeFile(`${out}/results-${selected??'all'}.json`,JSON.stringify({realLedgerUnchanged:true,results},null,2),{mode:0o600});
console.log(`${results.filter(r=>r.width).length} responsive checks passed; accessibility ${axeEnabled?'passed':'not run (documented browser crash)'}; zero AI requests.`);
