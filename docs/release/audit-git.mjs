// Audit the Git index and reachable history without printing credential values.
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import assert from 'node:assert/strict';
import process from 'node:process';
const git=(...args)=>execFileSync('git',args,{maxBuffer:128*1024*1024});
const paths=git('ls-files','-z').toString().split('\0').filter(Boolean),findings=[];
let secret='';try{secret=parseEnv(await readFile('.env','utf8')).ANTHROPIC_API_KEY?.trim()??'';}catch{/* CI does not need a key for pattern scanning. */}
const rules=[['anthropic-token',/sk-ant-[A-Za-z0-9_-]{20,}/],['github-token',/(?:ghp_|github_pat_)[A-Za-z0-9_]{20,}/],['private-key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/]];
const denied=path=>/(^|\/)\.env(?:\.|$)/.test(path)&&path!=='.env.example'||/(^|\/)(?:\.before-form|node_modules|dist|storybook-static|coverage)(\/|$)/.test(path)||/\.(?:log|pem|key|p12|sqlite|db)$/.test(path)||/(?:usual-browser|private-http)\.json$/.test(path);
function scan(bytes,label){if(secret.length>20&&bytes.includes(Buffer.from(secret)))findings.push({path:label,rule:'configured-key-match'});const text=bytes.toString();if(/\/Users\/[A-Za-z0-9_-]+\//.test(text))findings.push({path:label,rule:'personal-home-path'});for(const[name,rule]of rules)if(rule.test(text))findings.push({path:label,rule:name});}
for(const path of paths){if(denied(path))findings.push({path,rule:'private-or-generated-path'});scan(git('show',`:${path}`),path);}
const objects=git('rev-list','--objects','--all').toString().split('\n').filter(Boolean);let blobs=0;
for(const item of objects){const space=item.indexOf(' '),id=space<0?item:item.slice(0,space),path=space<0?'historical-blob':item.slice(space+1);if(git('cat-file','-t',id).toString().trim()!=='blob')continue;blobs++;if(denied(path))findings.push({path,rule:'historical-private-path'});scan(git('cat-file','blob',id),`history:${path}`);}
const addresses=git('log','--all','--format=%ae%n%ce').toString().split('\n').filter(Boolean),metadataPrivacyReviewRequired=addresses.some(v=>!v.endsWith('@users.noreply.github.com')&&v!=='noreply@github.com'&&!v.endsWith('.invalid'));
assert.deepEqual(findings,[],'Git content audit failed; inspect rule/path metadata locally, never print secret content.');
if(paths.includes('.env.example')){const example=parseEnv(git('show',':.env.example').toString());assert.equal(example.ANTHROPIC_API_KEY,'placeholder-only');assert.equal(example.BEFORE_FORM_LIVE_ENABLED,'false');}
const report={checkedAt:new Date().toISOString(),gitContentAuditPassed:true,indexPaths:paths.length,reachableHistoryBlobs:blobs,credentialMatches:0,privateOrGeneratedPaths:0,exactLocalKeyScan:secret.length>20?'performed':'not configured; pattern scan only',placeholderEnvironmentExampleOnly:true,metadataPrivacyReviewRequired,metadataNote:metadataPrivacyReviewRequired?'Existing Git author/committer metadata contains a non-noreply address. Review before any push; no address is printed and no history was rewritten.':'Only noreply or reserved invalid-domain metadata found.'};
if(!process.argv.includes('--check')){await mkdir('docs/release',{recursive:true});await writeFile('docs/release/GIT-AUDIT.json',JSON.stringify(report,null,2)+'\n');}console.log(JSON.stringify(report));
