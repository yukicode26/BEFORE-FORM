import { chromium, firefox, webkit } from 'playwright';
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const base=process.argv[2]??'http://127.0.0.1:5174';
const output='docs/application/evidence';await mkdir(output,{recursive:true});
const key='before-form.projects',url=`${base}/?concept=fieldnotes-app`;
const widths=[320,375,768,1024,1440],views=['Brief','Discover','Studio','Remix','History','Handoff'];
const results=[];
const manifest=JSON.parse(await readFile('docs/application/preservation.json','utf8'));
const intentional=['src/main.tsx','src/website/fieldnotes-refined/FieldnotesRefined.tsx','src/website/fieldnotes-refined/domain.ts','src/website/fieldnotes-refined/mockProvider.ts'];
for(const [file,hash]of Object.entries(manifest))if(!intentional.includes(file))assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),hash,`${file} changed`);
for(const [name,engine]of Object.entries({chromium,firefox,webkit})){
  let browser;
  try{browser=await engine.launch();}catch(e){results.push({browser:name,blocked:e.message});continue;}
  console.log(`${name}: application journey and responsive checks`);
  try{
    const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();page.setDefaultTimeout(15000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const button=(name)=>page.getByRole('button',{name,exact:true});
    const saved=()=>page.locator('.save-state').filter({hasText:'Saved on this device'}).waitFor();
    const library=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const scan=async(view)=>{for(const width of widths){
      await page.setViewportSize({width,height:1000});await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);results.push({browser:name,view,width,violations,overflow});assert.deepEqual(violations,[],`${name}/${view}/${width} axe`);assert.equal(overflow,false,`${name}/${view}/${width} overflow`);
      if(name==='chromium'&&[375,1440].includes(width)&&['Empty library','Project library','Studio','Remix','Handoff'].includes(view))await page.screenshot({path:`${output}/${view.toLowerCase().replaceAll(' ','-')}-${width}.png`,fullPage:true});
    }};
    await page.goto(url);await button('Create AFTER HOURS sample').waitFor();await scan('Empty library');
    await button('Create AFTER HOURS sample').click();await page.getByLabel('Lock colour palette',{exact:true}).check();
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.projects[0]?.session.current.locks.palette===true,key);
    const id=(await library()).projects[0].id;
    await page.getByLabel('Creative feedback',{exact:true}).fill('A draft that survives reload.');
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.projects[0]?.editor.note==='A draft that survives reload.',key);
    await page.reload();assert.equal(await page.getByLabel('Creative feedback').inputValue(),'A draft that survives reload.');assert.equal(await page.getByLabel('Lock colour palette',{exact:true}).isChecked(),true);
    await button('Save feedback').click();await button('Regenerate unlocked').click();await page.locator('.workspace-main [role="status"]').filter({hasText:'New draft ready'}).waitFor();await saved();
    assert.equal((await library()).projects[0].session.current.decisions.palette.value[0],'#173D32');assert.equal((await library()).projects[0].usage.length,1);
    await button('04 Remix').click();await page.getByLabel('Art direction',{exact:true}).selectOption('2');await button('Apply remix as new draft').click();await button('Review working draft →').click();
    await button('Approve current draft').click();await page.waitForFunction(k=>Object.values(JSON.parse(localStorage.getItem(k)).projects[0].session.current.approvals).every(Boolean),key);
    await button('06 Handoff').click();const handoff=await page.getByLabel('Structured developer handoff').innerText();assert.match(handoff,/A draft that survives reload/);
    const handoffDownload=page.waitForEvent('download');await button('Download approved .txt').click();const exported=await handoffDownload;assert.equal(await readFile(await exported.path(),'utf8'),handoff);
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).projects[0].handoffs.length===1,key);
    if(name==='chromium'){await context.grantPermissions(['clipboard-read','clipboard-write']);await button('Copy approved handoff').click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),handoff);}
    await page.reload();await button('06 Handoff').click();assert.equal(await button('Download approved .txt').isEnabled(),true);
    for(const [index,view]of views.entries()){await button(`0${index+1} ${view}`).click();await scan(view);}
    const typography=await page.evaluate(()=>{const h=document.querySelector('h1'),p=document.querySelector('.page-heading .eyebrow');return {font:getComputedStyle(h).fontFamily,eyebrow:getComputedStyle(p).fontSize,color:getComputedStyle(h).color};});
    assert.match(typography.font,/Arial/);assert.equal(typography.eyebrow,'10px');assert.equal(typography.color,'rgb(38, 58, 51)');
    await button('Projects').click();await scan('Project library');
    const original=page.getByRole('article',{name:'AFTER HOURS',exact:true});await original.getByRole('button',{name:'Rename',exact:true}).click();
    let dialog=page.getByRole('dialog',{name:'Rename project',exact:true});await dialog.getByLabel('Project name').fill('Night Study');await dialog.getByRole('button',{name:'Save name',exact:true}).click();
    const row=page.getByRole('article',{name:'Night Study',exact:true});await row.getByRole('button',{name:'Duplicate',exact:true}).click();
    const copy=page.getByRole('article',{name:'Night Study (copy)',exact:true});await copy.getByRole('button',{name:'Delete',exact:true}).click();
    dialog=page.getByRole('dialog',{name:'Delete project?',exact:true});await dialog.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.getByRole('article').count(),2);
    await copy.getByRole('button',{name:'Delete',exact:true}).click();await page.getByRole('dialog',{name:'Delete project?',exact:true}).getByRole('button',{name:'Delete project',exact:true}).click();assert.equal(await page.getByRole('article').count(),1);
    const backupDownload=page.waitForEvent('download');await row.getByRole('button',{name:'Export JSON',exact:true}).click();const backupFile=await backupDownload;const backup=await readFile(await backupFile.path(),'utf8');
    assert.equal(JSON.parse(backup).project.id,id);assert.equal(JSON.parse(backup).project.handoffs.length,1);
    await page.getByLabel('Restore project JSON',{exact:true}).setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(backup)});await page.getByText('Backup restored as a new project. Existing projects were not overwritten.',{exact:true}).waitFor();await saved();
    const imported=(await library()).activeProjectId;assert.notEqual(imported,id);assert.equal((await library()).projects.length,2);
    await page.getByLabel('Lock colour palette',{exact:true}).uncheck();await page.waitForFunction(({k,id})=>JSON.parse(localStorage.getItem(k)).projects.find(p=>p.id===id).session.current.locks.palette===false,{k:key,id:imported});
    assert.equal((await library()).projects.find(p=>p.id===id).session.current.locks.palette,true);
    await page.getByLabel('Switch saved project',{exact:true}).selectOption(id);assert.equal(await page.getByLabel('Lock colour palette',{exact:true}).isChecked(),true);
    await button('05 History').click();const historyCount=await page.locator('.creative-history>li').count();await button('Restore v1').click();assert.equal(await page.locator('.creative-history>li').count(),historyCount+1);
    await button('Inspect v1').click();await page.locator('.history-inspector:focus').waitFor();await saved();await page.reload();await button('06 Handoff').click();assert.equal(await button('Download approved .txt').isDisabled(),true);
    await button('Projects').click();const count=await page.getByRole('article').count();await page.getByLabel('Restore project JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')});await page.getByText(/Import failed/).waitFor();assert.equal(await page.getByRole('article').count(),count);
    await page.getByLabel('New project name').fill('Separate project');await button('Create project').click();await button('01 Brief').click();await page.getByLabel('The starting idea').fill('A quiet neighbourhood workshop.');await button('02 Discover').click();for(const input of await page.locator('.question textarea').all())await input.fill('A clear, practical answer.');await button('Save project context').click();await saved();assert.equal((await library()).projects.length,3);
    await page.getByRole('link',{name:'Skip to workspace'}).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#refined-main').evaluate(el=>document.activeElement===el),true);
    await button('03 Studio').click();await page.getByLabel('Lock motion',{exact:true}).focus();await page.keyboard.press('Space');await page.getByLabel('Lock motion',{exact:true}).and(page.locator(':checked')).waitFor();assert.equal(await page.getByLabel('Lock motion',{exact:true}).isChecked(),true);
    assert.equal(await page.locator('.board-leaves i').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    // A second tab must preserve its in-memory edits when the saved library changes elsewhere.
    const second=await context.newPage();await second.goto(url);await second.getByRole('button',{name:'03 Studio',exact:true}).waitFor();await button('Projects').click();await second.getByRole('alert').filter({hasText:'another tab'}).waitFor();await second.close();
    const savedRaw=JSON.stringify(await library());await context.close();
    // Simulate a browser restart by opening a fresh context with the same origin storage snapshot.
    const restarted=await browser.newContext({storageState:{cookies:[],origins:[{origin:base,localStorage:[{name:key,value:savedRaw}]}]}}),again=await restarted.newPage();await again.goto(url);await again.getByRole('heading',{name:'A place for every beginning.'}).waitFor();assert.equal(await again.getByRole('article').count(),3);await restarted.close();
    for(const failure of ['corrupt','future','quota','migration']){
      const test=await browser.newContext();const testPage=await test.newPage();testPage.setDefaultTimeout(15000);
      let raw=failure==='corrupt'?'broken original':failure==='future'?JSON.stringify({schemaVersion:999}):null;
      if(failure==='migration'){const full=JSON.parse(savedRaw);raw=JSON.stringify({schemaVersion:1,activeProjectId:null,projects:full.projects.map(p=>({id:p.id,createdAt:p.createdAt,updatedAt:p.updatedAt,session:p.session}))});}
      await test.addInitScript(({key,raw,failure})=>{if(raw!==null)localStorage.setItem(key,raw);if(failure==='quota'){const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Storage full','QuotaExceededError');return original.call(this,k,v);};}},{key,raw,failure});
      await testPage.goto(url);
      if(failure==='quota'){await testPage.getByRole('button',{name:'Create AFTER HOURS sample'}).click();await testPage.getByRole('alert').filter({hasText:'not saved'}).waitFor();assert.equal(await testPage.getByRole('button',{name:'Export project JSON'}).isEnabled(),true);}
      else {await testPage.getByRole('alert').waitFor();assert.equal(await testPage.evaluate(k=>localStorage.getItem(k),key),raw);await testPage.getByRole('button',{name:'Keep a recovery copy and enable saving'}).click();await testPage.getByRole('dialog').getByRole('button',{name:'Keep recovery copy and save'}).click();await testPage.getByText(/Original data retained under recovery key/).waitFor();assert.equal(await testPage.evaluate(k=>JSON.parse(localStorage.getItem(k)).schemaVersion,key),2);assert.equal(await testPage.evaluate(({k,raw})=>Object.keys(localStorage).some(key=>key.startsWith(k+'.recovery.')&&localStorage.getItem(key)===raw),{k:key,raw}),true);}
      results.push({browser:name,storageScenario:failure,result:'passed'});await test.close();
    }
    assert.deepEqual(errors,[]);results.push({browser:name,journey:'passed',restart:'passed',isolation:'passed',imports:'passed',approvedTypography:typography});
  }finally{await browser.close();await writeFile(`${output}/results.json`,JSON.stringify(results,null,2));}
}
console.log(JSON.stringify({cases:results.length,blocked:results.filter(r=>r.blocked)},null,2));assert.equal(results.filter(r=>r.blocked).length,0);
