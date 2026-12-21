import { chromium, firefox, webkit } from 'playwright';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),results=[],url='http://127.0.0.1:5174/?concept=fieldnotes-app';
const selected = process.argv[2]?.split(',');
if(selected){const previous=JSON.parse(await (await import('node:fs/promises')).readFile('docs/application/evidence/restart-results.json','utf8'));results.push(...previous.filter(r=>!selected.includes(r.browser)));}
for(const [name,engine]of Object.entries({chromium,firefox,webkit}).filter(([name])=>!selected||selected.includes(name))){
  const profile=await mkdtemp('/private/tmp/before-form-restart-');let context;
  try{
    context=await engine.launchPersistentContext(profile,{headless:true});let page=await context.newPage();
    await page.goto(url);await page.getByRole('button',{name:'Create AFTER HOURS sample'}).click();await page.getByLabel('Lock typography',{exact:true}).check();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('before-form.projects'))?.projects[0]?.session.current.locks.typography===true);
    await page.getByRole('button',{name:'Approve current draft',exact:true}).click();await page.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('before-form.projects')).projects[0].session.current.approvals).every(Boolean));
    await context.close();context=undefined;
    context=await engine.launchPersistentContext(profile,{headless:true});page=await context.newPage();await page.goto(url);
    await page.getByLabel('Lock typography',{exact:true}).and(page.locator(':checked')).waitFor();await page.getByRole('button',{name:'06 Handoff',exact:true}).click();await page.getByRole('button',{name:'Download approved .txt',exact:true}).and(page.locator(':enabled')).waitFor();
    if(process.argv[3]==='restart-only'){
      results.push({browser:name,persistentProfileRestart:'passed',locksAndApprovals:'passed',renameErrorModalViewports:0,deleteConfirmation:'covered by main verification; extra full-rule profile scan not repeated'});
      console.log(`${name}: real browser restart passed`);
      continue;
    }
    await page.getByRole('button',{name:'Projects',exact:true}).click();await page.getByRole('article',{name:'AFTER HOURS',exact:true}).getByRole('button',{name:'Rename',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Rename project',exact:true});await dialog.getByLabel('Project name').fill(' ');await dialog.getByRole('button',{name:'Save name',exact:true}).click();await dialog.getByRole('alert').waitFor();
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    for(const width of [320,375,768,1024,1440]){
      await page.setViewportSize({width,height:900});const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id));assert.deepEqual(violations,[],`${name}/${width} modal accessibility`);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      if(name==='chromium'&&width===375)await page.screenshot({path:'docs/application/evidence/rename-validation-375.png',fullPage:true});
    }
    await dialog.getByRole('button',{name:'Cancel',exact:true}).click();await page.getByRole('article',{name:'AFTER HOURS',exact:true}).getByRole('button',{name:'Delete',exact:true}).click();
    const deletion=page.getByRole('dialog',{name:'Delete project?',exact:true});await deletion.waitFor();await page.setViewportSize({width:320,height:900});await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});assert.deepEqual(await page.evaluate(async()=>(await window.axe.run(document)).violations.map(v=>v.id)),[]);
    await deletion.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.getByRole('article').count(),1);
    results.push({browser:name,persistentProfileRestart:'passed',locksAndApprovals:'passed',renameErrorModalViewports:5,deleteConfirmation:'passed'});console.log(`${name}: real browser restart and modal checks passed`);
  }finally{if(context)await context.close();await rm(profile,{recursive:true,force:true});await writeFile('docs/application/evidence/restart-results.json',JSON.stringify(results,null,2));}
}
