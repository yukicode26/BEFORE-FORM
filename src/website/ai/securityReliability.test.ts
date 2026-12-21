import { describe, expect, it } from 'vitest';
import { request as httpRequest } from 'node:http';
import { readFileSync } from 'node:fs';
import { createApp } from '../../../server/http';
import { readConfig } from '../../../server/config';
import { Ledger, type LedgerStorage } from '../../../server/ledger';
import { createSession } from '../fieldnotes-refined/domain';
import type { DirectionProvider } from '../../../server/provider';
const brief=createSession().current.project;
const fixture=JSON.parse(readFileSync('docs/first-live-test/evidence/validated-directions.json','utf8'));
function deferred() { let resolve!: () => void; const promise=new Promise<void>(r=>{resolve=r;}); return {promise,resolve}; }
function storage(raw:string|null=null):LedgerStorage {let value=raw;return {read:()=>value,write:s=>{value=s;}};}
function send(url:string,token?:string,requestId=crypto.randomUUID(),customHeaders={}) {
 return new Promise<{status:number;body:Record<string,unknown>}>((resolve,reject)=>{
  const body=JSON.stringify({operation:'generate-directions',requestId,model:'claude-haiku-5-5',brief});
  const req=httpRequest(url,{method:'POST',headers:{host:'127.0.0.1:8787','content-type':'application/json',...(token?{'x-before-form-token':token}:{}),...customHeaders}},res=>{let text='';res.on('data',chunk=>text+=chunk);res.on('end',()=>resolve({status:res.statusCode!,body:JSON.parse(text)}));});req.on('error',reject);req.end(body);
 });
}
async function harness(provider:(onMessage:()=>void)=>DirectionProvider,run:(url:string,token:string,ledger:Ledger)=>Promise<void>,overrides={}) {
 const config={...readConfig({ANTHROPIC_API_KEY:'test-only-no-network',BEFORE_FORM_LIVE_ENABLED:'true',BEFORE_FORM_MAX_REQUESTS:'10',BEFORE_FORM_BUDGET_USD:'0.10'}),...overrides};
 const ledger=new Ledger(storage(),config),server=createApp(config,ledger,provider);await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});const addr=server.address();if(!addr||typeof addr==='string')throw new Error('No test port');
 const url=`http://127.0.0.1:${addr.port}`;
 try{
  const token=await new Promise<string>((resolve,reject)=>{const req=httpRequest(`${url}/api/ai/status`,{headers:{host:'127.0.0.1:8787'}},res=>{let text='';res.on('data',s=>text+=s);res.on('end',()=>resolve(JSON.parse(text).token));});req.on('error',reject);req.end();});await run(`${url}/api/ai/generate`,token,ledger);
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
}
const usage={model:'claude-haiku-5-5',inputTokens:816,outputTokens:1605,estimatedUsd:.0008841};
describe('Stage 4D HTTP and spending boundaries without provider traffic',()=>{
 it('rejects malformed credentials and foreign fetches before provider work',async()=>{
  let calls=0;await harness(()=>({propose:async()=>{calls++;return {result:fixture,usage};}}),async(url,token)=>{
   expect((await send(url,'g'.repeat(64))).status).toBe(403);expect((await send(url,'é'.repeat(64))).status).toBe(403);expect((await send(url,token,undefined,{'sec-fetch-site':'cross-site'})).status).toBe(403);expect((await send(url,token,undefined,{origin:'https://evil.example'})).status).toBe(403);expect(calls).toBe(0);
  });
 });
 it('validates complete output before success accounting, records real observed usage on invalid output, and never returns raw content',async()=>{
  await harness(onMessage=>({propose:async()=>{onMessage();return {result:{directions:[{name:'test-only-private-provider-text'}]} as never,usage};}}),async(url,token,ledger)=>{
   const response=await send(url,token);expect(response.status).toBe(502);expect(response.body).toMatchObject({error:{code:'invalid_response'}});expect(JSON.stringify(response.body)).not.toContain('test-only-private-provider-text');expect(ledger.summary().estimatedUsd).toBe(.0008841);
   expect(JSON.stringify(ledger.summary())).not.toContain('test-only-no-network');
  });
 });
 it('recomputes estimated cost at the backend and fails closed on invalid token metadata',async()=>{
  await harness(onMessage=>({propose:async()=>{onMessage();return {result:fixture,usage:{...usage,estimatedUsd:0}};}}),async(url,token,ledger)=>{const response=await send(url,token);expect(response.body).toMatchObject({usage:{estimatedUsd:.0008841}});expect(ledger.summary().estimatedUsd).toBe(.0008841);});
  await harness(onMessage=>({propose:async()=>{onMessage();return {result:fixture,usage:{...usage,inputTokens:-1}};}}),async(url,token,ledger)=>{expect((await send(url,token)).status).toBe(502);expect(ledger.summary().estimatedUsd).toBe(.0028672);});
 });
 it('does not allow concurrent reservations to exceed budget even when configured concurrency permits two',async()=>{
  const gate=deferred();let calls=0;
  await harness(onMessage=>({propose:async()=>{calls++;onMessage();await gate.promise;return {result:fixture,usage};}}),async(url,token,ledger)=>{
   const first=send(url,token);await new Promise<void>(resolve=>{const check=()=>{if(calls===1)resolve();else setTimeout(check,1);};check();});
   const second=await send(url,token);expect(second.status).toBe(429);expect(calls).toBe(1);expect(ledger.summary().requests).toBe(1);gate.resolve();expect((await first).status).toBe(200);
  },{concurrency:2,budgetUsd:.004});
 });
 it('rejects duplicate in-flight requests before provider work and keeps the reservation until completion',async()=>{
  const gate=deferred();let calls=0;
  await harness(onMessage=>({propose:async()=>{calls++;onMessage();await gate.promise;return {result:fixture,usage};}}),async(url,token,ledger)=>{
   const id=crypto.randomUUID(),first=send(url,token,id);await new Promise<void>(resolve=>{const check=()=>{if(calls===1)resolve();else setTimeout(check,1);};check();});expect((await send(url,token,id)).status).toBe(409);expect(ledger.summary().reserved).toBe(1);gate.resolve();expect((await first).status).toBe(200);expect(calls).toBe(1);
  });
 });
 it('enforces an actual server deadline and retains the maximum possible charge without retrying',async()=>{
  let calls=0;await harness(onMessage=>({propose:async(_brief,signal)=>{calls++;onMessage();return new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('test private error','AbortError')),{once:true}));}}),async(url,token,ledger)=>{
   const response=await send(url,token);expect(response.status).toBe(504);expect(JSON.stringify(response.body)).not.toContain('test private error');expect(ledger.summary().estimatedUsd).toBe(.0028672);expect(calls).toBe(1);
  },{timeoutMs:25});
 });
 it('cancels on browser disconnect while preserving the uncertain spending reservation',async()=>{
  const aborted=deferred();let started=false;
  await harness(onMessage=>({propose:async(_brief,signal)=>{started=true;onMessage();return new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>{aborted.resolve();reject(new DOMException('Cancelled','AbortError'));},{once:true}));}}),async(url,token,ledger)=>{
   const req=httpRequest(url,{method:'POST',headers:{host:'127.0.0.1:8787','content-type':'application/json','x-before-form-token':token}});req.on('error',()=>{});req.end(JSON.stringify({operation:'generate-directions',requestId:crypto.randomUUID(),brief}));
   await new Promise<void>(resolve=>{const check=()=>{if(started)resolve();else setTimeout(check,1);};check();});req.destroy();await aborted.promise;expect(ledger.summary().estimatedUsd).toBe(.0028672);expect(ledger.summary().requests).toBe(1);
  });
 });
});
it('rejects corrupted stored token counts rather than allowing misleading usage totals',()=>{
 const c=readConfig({});for(const inputTokens of [-1,'816',1.5])expect(()=>new Ledger(storage(JSON.stringify({version:1,entries:[{id:'record',fingerprint:'hash',at:1,state:'success',estimatedUsd:.0008841,model:'claude-haiku-5-5',inputTokens}]})),c)).toThrow();
});
it('does not retry the message operation after a provider failure',async()=>{
 const {vi}=await import('vitest');const {createClaudeProvider}=await import('../../../server/provider');let count=0,messages=0;
 vi.stubGlobal('fetch',vi.fn().mockImplementation(async(url:RequestInfo|URL)=>{if(String(url).endsWith('/count_tokens')){count++;return new Response(JSON.stringify({input_tokens:100}),{headers:{'content-type':'application/json'}});}messages++;return new Response(JSON.stringify({type:'error',error:{type:'overloaded_error',message:'test-only-upstream-private-detail'}}),{status:529,headers:{'content-type':'application/json'}});}));
 try{const c=readConfig({ANTHROPIC_API_KEY:'test-only-not-a-real-key',BEFORE_FORM_LIVE_ENABLED:'true'});await expect(createClaudeProvider(c).propose(brief,new AbortController().signal)).rejects.toThrow();expect(count).toBe(1);expect(messages).toBe(1);}finally{vi.unstubAllGlobals();}
});
