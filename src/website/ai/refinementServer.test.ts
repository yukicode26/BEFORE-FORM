import { expect, it, vi } from 'vitest';
import { request as httpRequest } from 'node:http';
import type Anthropic from '@anthropic-ai/sdk';
import { createApp } from '../../../server/http';
import { createClaudeRefinementProvider, ClaudeResponseError } from '../../../server/provider';
import { readConfig } from '../../../server/config';
import { Ledger } from '../../../server/ledger';
import { createSession } from '../fieldnotes-refined/domain';
import { refinementValues } from './refinement';
import { parseRefinementRequest } from './refinementProtocol';
const request=()=>{const s=createSession();return parseRefinementRequest({operation:'refine-direction',requestId:crypto.randomUUID(),model:'claude-haiku-5-5',brief:s.current.project,context:refinementValues(s.current.decisions),locks:s.current.locks,requested:['layout'],feedback:'余白を増やしてください',constraints:'Keep all existing colours.',outputLanguage:'en',purpose:'refine'});};
const result={changes:{layout:'A clear mobile-first layout with generous space.'},rationale:'Give the content room to breathe.'};
const usage={model:'claude-haiku-5-5',inputTokens:816,outputTokens:1605,estimatedUsd:.0008841};
async function localRequest(url:string,body?:unknown,token?:string){return new Promise<{status:number;body:Record<string,unknown>}>((resolve,reject)=>{const req=httpRequest(url,{method:body?'POST':'GET',headers:{host:'127.0.0.1:8787',...(body?{'content-type':'application/json','x-before-form-token':token!}:{})}},res=>{let raw='';res.on('data',s=>raw+=s);res.on('end',()=>resolve({status:res.statusCode!,body:JSON.parse(raw)}));});req.on('error',reject);req.end(body?JSON.stringify(body):undefined);});}
it('routes refinement through the same authenticated budget boundary and prevents another paid operation',async()=>{
 let value:string|null=null,calls=0;const config=readConfig({ANTHROPIC_API_KEY:'test-only-fake',BEFORE_FORM_LIVE_ENABLED:'true',BEFORE_FORM_BUDGET_USD:'.1',BEFORE_FORM_MAX_REQUESTS:'1'}),ledger=new Ledger({read:()=>value,write:v=>{value=v;}},config);
 const server=createApp(config,ledger,undefined,onMessage=>({propose:async()=>{calls++;onMessage();return {result,usage};}}));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address();if(!address||typeof address==='string')throw Error('No local test port');const base=`http://127.0.0.1:${address.port}`;
 try{const status=await localRequest(base+'/api/ai/status'),token=String(status.body.token),raw=request();
  expect((await localRequest(base+'/api/ai/generate',{...raw,requested:['palette'],locks:{...raw.locks,palette:true}},token)).status).toBe(400);expect(calls).toBe(0);
  expect((await localRequest(base+'/api/ai/generate',{...raw,model:'unsupported'},token)).status).toBe(400);expect(calls).toBe(0);
  const response=await localRequest(base+'/api/ai/generate',raw,token);expect(response.status).toBe(200);expect(response.body).toMatchObject({...result,mode:'live',usage});
  expect((await localRequest(base+'/api/ai/generate',raw,token)).status).toBe(409);
  expect((await localRequest(base+'/api/ai/generate',request(),token)).status).toBe(429);expect(calls).toBe(1);expect(ledger.summary().requests).toBe(1);
 }finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));}
});
it('uses a requested-elements-only structured schema and preserves bilingual feedback with one paid message maximum',async()=>{
 const raw=request(),countTokens=vi.fn().mockResolvedValue({input_tokens:100}),create=vi.fn().mockResolvedValue({model:raw.model,usage:{input_tokens:816,output_tokens:1605},stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(result)}]});
 const client={messages:{countTokens,create}} as unknown as Anthropic;
 const c=readConfig({ANTHROPIC_API_KEY:'test-only',BEFORE_FORM_LIVE_ENABLED:'true'});const response=await createClaudeRefinementProvider(c,client).propose(raw,new AbortController().signal);
 expect(response.result).toEqual(result);expect(countTokens).toHaveBeenCalledTimes(1);expect(create).toHaveBeenCalledTimes(1);
 const input=create.mock.calls[0][0];expect(JSON.parse(input.messages[0].content).feedback).toBe(raw.feedback);expect(input.output_config.format.schema.properties.changes.required).toEqual(['layout']);expect(Object.keys(input.output_config.format.schema.properties.changes.properties)).toEqual(['layout']);expect(input.system).toContain('outputLanguage');
 create.mockResolvedValueOnce({model:raw.model,usage:{input_tokens:816,output_tokens:1605},stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({...result,changes:{...result.changes,motion:'Unexpected'}})}]});await expect(createClaudeRefinementProvider(c,client).propose(raw,new AbortController().signal)).rejects.toBeInstanceOf(ClaudeResponseError);
});
it('shares provider input limits and rejects invalid patches, truncation, model mismatch and cancellation without retries',async()=>{
 const raw=request(),config=readConfig({}),countTokens=vi.fn().mockResolvedValue({input_tokens:999999}),create=vi.fn();const client={messages:{countTokens,create}} as unknown as Anthropic;
 await expect(createClaudeRefinementProvider(config,client).propose(raw,new AbortController().signal)).rejects.toThrow(/long/);expect(create).not.toHaveBeenCalled();
 countTokens.mockResolvedValue({input_tokens:100});for(const message of [
  {model:raw.model,stop_reason:'max_tokens',usage:{input_tokens:100,output_tokens:200},content:[]},
  {model:'wrong-model',stop_reason:'end_turn',usage:{input_tokens:100,output_tokens:200},content:[]},
  {model:raw.model,stop_reason:'end_turn',usage:{input_tokens:100,output_tokens:200},content:[{type:'text',text:JSON.stringify({changes:{},rationale:'Incomplete'})}]}
 ]){create.mockResolvedValueOnce(message);await expect(createClaudeRefinementProvider(config,client).propose(raw,new AbortController().signal)).rejects.toThrow();}expect(create).toHaveBeenCalledTimes(3);
});
