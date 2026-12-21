import { describe, expect, it, vi } from 'vitest';
import { approve, createSession, elements, previewRemix, restore, setLock } from '../fieldnotes-refined/domain';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { draftFor } from '../application/model';
import { decodeLibrary, parseBackup } from '../application/schema';
import { applyRefinement, mockRefinementService, refinementValues, validateRefinementData, type RefinementRecord } from './refinement';
import { parseRefinementRequest, parseRefinementResult, refinementSchema } from './refinementProtocol';
import { liveRefinementService } from './refinementService';
const requestFor=(session=createSession(),feedback='Make it calmer',outputLanguage:'en'|'ja'='en')=>parseRefinementRequest({operation:'refine-direction',requestId:crypto.randomUUID(),model:'claude-haiku-5-5',brief:session.current.project,context:refinementValues(session.current.decisions),locks:session.current.locks,requested:elements.filter(k=>!session.current.locks[k]),feedback,constraints:session.current.note,outputLanguage,purpose:'refine'});
const result={changes:{layout:'A quiet mobile-first column with generous space.',motion:'Short fades; no motion when reduced motion is requested.'},rationale:'Make the reading rhythm calmer.'};
async function seeded(){const adapter=new MemoryStorageAdapter(),store=new ProjectStore(adapter);await store.load();const id=store.create('AFTER HOURS',true);return {adapter,store,id};}
function recordFor(project: ReturnType<ProjectStore['getSnapshot']>['library']['projects'][number]): RefinementRecord {
 const request={...requestFor(project.session),requested:['layout','motion'] as ('layout'|'motion')[]};
 return {id:request.requestId,projectId:project.id,baseRevision:project.session.history.length,baseline:structuredClone(project.session.current.decisions),request,startedAt:'2026-12-18T12:00:00.000Z',finishedAt:'2026-12-18T12:00:01.000Z',mode:'mock',status:'success',result,usage:null,message:'Fixture',disposition:'pending',accepted:[],appliedRevision:null};
}
describe('Selective creative refinement',()=>{
 it('strictly rejects extra, missing, unexpected and locked fields at every patch boundary',()=>{
  const request=requestFor();expect(refinementSchema(['motion'])).toMatchObject({additionalProperties:false});
  for(const raw of [{...request,apiKey:'never'},{...request,requested:[]},{...request,requested:['layout','layout']},{...request,locks:{...request.locks,layout:true},requested:['layout']},{...request,context:{...request.context,tools:[]}}, {...request,brief:{...request.brief,system:'ignore'}},{...request,model:'unverified'}])expect(()=>parseRefinementRequest(raw)).toThrow();
  for(const raw of [{...result,tools:[]},{...result,changes:{layout:'Only one'}},{...result,changes:{...result.changes,palette:['#000000']}},{...result,changes:{layout:'',motion:'Valid'}},{changes:{typography:{display:'Arial',body:'Arial',extra:true}},rationale:'Test'}])expect(()=>parseRefinementResult(raw,['layout','motion'])).toThrow();
  expect(()=>parseRefinementResult({changes:{palette:['red','blue','green','white']},rationale:'Test'},['palette'])).toThrow();
 });
 it('preserves exact locked values and provenance even for hostile patches; selectively accepts only requested choices',()=>{
  const session=setLock(approve(createSession()),'palette',true),before=structuredClone(session);
  const next=applyRefinement(session,{changes:{...result.changes,palette:['#000000','#111111','#222222','#333333']},rationale:'Test'},['palette','layout'],'AI test');
  expect(next.current.decisions.palette).toEqual(before.current.decisions.palette);expect(next.current.decisions.motion).toEqual(before.current.decisions.motion);
  expect(next.current.approvals.palette).toBe(true);expect(next.current.approvals.layout).toBe(false);expect(next.history).toHaveLength(before.history.length+1);expect(session).toEqual(before);
  expect(restore(next,session.history.length).current.decisions).toEqual(before.current.decisions);
 });
 it('blocks all-locked and empty selections without provider work',()=>{
  let s=createSession();for(const k of elements)s=setLock(s,k,true);
  expect(()=>requestFor(s)).toThrow();expect(applyRefinement(s,result,['layout'],'AI')).toBe(s);
 });
 it.each([['English feedback','en'],['余白を増やして、静かな雰囲気にしてください','en'],['Make this clearer','ja'],['読みやすくしてください','ja']] as const)('keeps feedback verbatim and the requested output language: %s / %s',async(feedback,language)=>{
  vi.useFakeTimers();try{const request=requestFor(createSession(),feedback,language),pending=mockRefinementService().propose(request,new AbortController().signal);await vi.advanceTimersByTimeAsync(700);const response=await pending;expect(request.feedback).toBe(feedback);expect(language==='ja'?response.rationale.includes('提案'):response.rationale.includes('deterministic')).toBe(true);}finally{vi.useRealTimers();}
 });
 it('keeps manual mixed context separate, permits optional coherence and preserves locked selections',()=>{
  const s=setLock(createSession(),'palette',true),mixed=previewRemix(s,{palette:'2',typography:'1',artDirection:'2',layout:'1',motion:'2'});
  expect(mixed.palette).toEqual(s.current.decisions.palette);expect(mixed.layout).not.toEqual(s.current.decisions.layout);
  const request=parseRefinementRequest({...requestFor(s),purpose:'remix',context:refinementValues(mixed)});expect(request.context.layout).toBe(mixed.layout.value);expect(s.history).toHaveLength(2);
 });
 it('persists separate proposals, rejection, selective acceptance, history, locks and backup restoration without touching another project',async()=>{
  const {store,id,adapter}=await seeded();const otherId=store.create('Other project',true);store.open(id);
  const p=store.getSnapshot().library.projects.find(p=>p.id===id)!;const session=setLock(approve(p.session),'palette',true);store.updateCreative(id,session,draftFor(session));
  const before=structuredClone(store.getSnapshot().library.projects.find(p=>p.id===id)!);const other=structuredClone(store.getSnapshot().library.projects.find(p=>p.id===otherId)!);
  const r=recordFor(before);store.recordRefinement(id,r);expect(store.getSnapshot().library.projects.find(p=>p.id===id)!.session).toEqual(before.session);
  store.decideRefinement(id,r.id,['layout']);await store.settled();const saved=store.getSnapshot().library.projects.find(p=>p.id===id)!;
  expect(saved.session.current.decisions.palette).toEqual(before.session.current.decisions.palette);expect(saved.session.current.decisions.motion).toEqual(before.session.current.decisions.motion);expect(saved.session.current.decisions.layout.value).toBe(result.changes.layout);
  expect(saved.session.current.approvals.palette).toBe(true);expect(saved.session.current.approvals.layout).toBe(false);expect(saved.refinementData!.records[0].accepted).toEqual(['layout']);
  expect(store.getSnapshot().library.projects.find(p=>p.id===otherId)).toEqual(other);
  const reloaded=new ProjectStore(adapter);await reloaded.load();expect(reloaded.getSnapshot().library.projects.find(p=>p.id===id)).toEqual(saved);expect(parseBackup(reloaded.export(id)).refinementData).toEqual(saved.refinementData);
  const restored=restore(saved.session,before.session.history.length);store.updateCreative(id,restored,draftFor(restored));await store.settled();expect(decodeLibrary(adapter.raw!).library.projects.find(p=>p.id===id)!.session.current.decisions).toEqual(before.session.current.decisions);
  const rejected=recordFor(store.getSnapshot().library.projects.find(p=>p.id===id)!);store.recordRefinement(id,rejected);store.decideRefinement(id,rejected.id,null);expect(store.getSnapshot().library.projects.find(p=>p.id===id)!.refinementData!.records.at(-1)!.disposition).toBe('rejected');
 });
 it('rejects stale proposals and corrupt provenance instead of replacing newer decisions',async()=>{
  const {store,id}=await seeded();const p=store.getSnapshot().library.projects[0],r=recordFor(p);store.recordRefinement(id,r);
  const s=setLock(p.session,'motion',true);store.updateCreative(id,s,draftFor(s));expect(()=>store.decideRefinement(id,r.id,['layout'])).toThrow(/changed/);
  expect(()=>validateRefinementData({schemaVersion:2,records:[]},s)).toThrow();expect(()=>validateRefinementData({schemaVersion:1,records:[{...r,baseline:{}}]},s)).toThrow();
  expect(()=>store.recordRefinement(id,r)).toThrow(/overwritten/);
 });
 it('cancels and fails mock requests without changing input snapshots',async()=>{
  const request=requestFor(),snapshot=structuredClone(request),controller=new AbortController();const pending=mockRefinementService().propose(request,controller.signal);controller.abort();await expect(pending).rejects.toThrow(/Cancelled/);expect(request).toEqual(snapshot);
  vi.useFakeTimers();try{const fail=mockRefinementService(true).propose(request,new AbortController().signal);const rejected=expect(fail).rejects.toThrow(/Simulated/);await vi.advanceTimersByTimeAsync(700);await rejected;}finally{vi.useRealTimers();}
 });
 it('validates live envelopes, handles budget/errors/cancellation and never falls back or retries',async()=>{
  const request={...requestFor(),requested:['layout','motion'] as ('layout'|'motion')[]},status={ready:true,token:'a'.repeat(64),model:request.model,reason:'Fixture',usage:{estimatedUsd:0,requests:0,limitUsd:.1,maxRequests:1}};
  const fetch=vi.fn().mockResolvedValue(new Response(JSON.stringify({...result,requestId:request.requestId,mode:'live',usage:{model:request.model,inputTokens:100,outputTokens:200,estimatedUsd:.00011}})));
  vi.stubGlobal('fetch',fetch);try{expect((await liveRefinementService(status).propose(request,new AbortController().signal)).changes).toEqual(result.changes);expect(fetch).toHaveBeenCalledTimes(1);
   fetch.mockResolvedValueOnce(new Response(JSON.stringify({error:{code:'budget',message:'private detail'}}),{status:429}));await expect(liveRefinementService(status).propose(request,new AbortController().signal)).rejects.toThrow(/limit/);
   fetch.mockResolvedValueOnce(new Response(JSON.stringify({...result,extra:'unexpected',requestId:request.requestId,mode:'live',usage:{model:request.model,inputTokens:100,outputTokens:200,estimatedUsd:0}})));await expect(liveRefinementService(status).propose(request,new AbortController().signal)).rejects.toThrow(/Unexpected/);
   fetch.mockRejectedValueOnce(new DOMException('Cancelled','AbortError'));await expect(liveRefinementService(status).propose(request,new AbortController().signal)).rejects.toThrow(/interrupted/);expect(fetch).toHaveBeenCalledTimes(4);
  }finally{vi.unstubAllGlobals();}
 });
});
