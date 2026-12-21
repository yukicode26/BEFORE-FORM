// Secret-free release gate: inspect only built public files, never .env or a provider.
import {readFile,readdir,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
const html=await readFile('dist/index.html','utf8'),decoded=html.replaceAll('&#39;',"'");
assert.ok(decoded.includes("connect-src 'none'"),'Public CSP must disable connections.');
assert.ok(html.indexOf('Content-Security-Policy')>=0&&html.indexOf('Content-Security-Policy')<html.indexOf('<script'),'CSP must precede scripts.');
assert.ok(!html.includes('/src/'),'Built HTML must not reference source files.');
const headers=await readFile('dist/_headers','utf8');for(const required of ["frame-ancestors 'none'",'nosniff','no-referrer','Permissions-Policy'])assert.ok(headers.includes(required),'Missing deployment header policy.');
let files=0,javascript='';
async function inspect(path){for(const name of await readdir(path)){const file=`${path}/${name}`,info=await stat(file);if(info.isDirectory())await inspect(file);else{
 assert.ok(!/(^\.|\.(?:map|ts|tsx|json|log)$)/.test(name),'Non-public artifact included.');const text=await readFile(file,'utf8');assert.ok(!/sk-ant-[A-Za-z0-9_-]{20,}/.test(text),'Potential credential in public artifact.');if(name.endsWith('.js'))javascript+=text;files++;
}}}
await inspect('dist');assert.ok(javascript.length>0,'No application bundle.');
for(const marker of ['Three ways into an idea','Open saved Claude directions','PROJECT 09 · DESIGN EXPLORATION','Lamplight Greenhouse'])assert.ok(!javascript.includes(marker),'Development-only content in public artifact.');
console.log(JSON.stringify({passed:true,files,publicMockArtifact:true,cspBeforeScripts:true,developmentArchivesExcluded:true,sourceMapsAbsent:true,potentialCredentialMatches:0}));
