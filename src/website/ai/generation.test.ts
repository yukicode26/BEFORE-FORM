import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { approve, elements, restore, setLock } from '../fieldnotes-refined/domain';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { decodeLibrary, parseBackup } from '../application/schema';
import { draftFor } from '../application/model';
import { toSources } from './service';
import { validateGenerationData, type GenerationRecord } from './generation';
import { parseDirections } from './protocol';
import { isModelId, MODELS, estimateUsd, modelLimits } from './models';
const fixture = JSON.parse(readFileSync('docs/first-live-test/evidence/validated-directions.json','utf8'));
async function setup() { const storage = new MemoryStorageAdapter(), store = new ProjectStore(storage); await store.load(); const id = store.create('AFTER HOURS',true); return {storage,store,id}; }
function record(p: ReturnType<ProjectStore['getSnapshot']>['library']['projects'][0], status: GenerationRecord['status'] = 'success'): GenerationRecord { return { id: crypto.randomUUID(), projectId: p.id, projectName: p.session.current.project.name, brief: structuredClone(p.session.current.project), model: 'claude-haiku-5-5', mode: 'live', startedAt: '2026-12-18T00:00:00.000Z', finishedAt: status==='generating' ? null : '2026-12-18T00:00:13.000Z', status, directions: status==='success' ? toSources(parseDirections(fixture)) : [], usage: status==='success' ? fixture.usage : null, message: '' }; }
describe('persisted generation records and explicit application',()=>{
  it('stores genuine fixture proposals without changing working values, approvals, locks or history; restores after reload and backup',async()=>{
    const {storage,store,id}=await setup(); const original=structuredClone(store.getSnapshot().library.projects[0]); const r=record(original); store.recordGeneration(id,r); await store.settled();
    const next=new ProjectStore(storage);await next.load(); const p=next.getSnapshot().library.projects[0]; expect(p.session).toEqual(original.session);expect(p.directions).toEqual(original.directions);expect(p.generationData?.records[0]).toEqual(r);expect(parseBackup(next.export(id))).toEqual(p);
    const duplicated=next.duplicate(id);await next.settled();expect(next.getSnapshot().library.projects.find(p=>p.id===duplicated)?.generationData?.records[0].projectId).toBe(id);
  });
  it('applies only explicit selected unlocked values, preserves exact locks and approvals, records history and can restore',async()=>{
    const {store,id,storage}=await setup(); const p=store.getSnapshot().library.projects[0];let session=approve(p.session);session=setLock(session,'palette',true);store.updateCreative(id,session,draftFor(session));
    const before=structuredClone(store.getSnapshot().library.projects[0]),r=record(before);store.recordGeneration(id,r);store.applyGeneratedProposal(id,r.id,'1');await store.settled(); const next=new ProjectStore(storage);await next.load();const applied=next.getSnapshot().library.projects[0];
    expect(applied.session.current.decisions.palette).toEqual(before.session.current.decisions.palette);expect(applied.session.current.approvals.palette).toBe(true);
    for(const k of elements.filter(k=>k!=='palette')){expect(applied.session.current.decisions[k]).toEqual(r.directions[1].decisions[k]);expect(applied.session.current.approvals[k]).toBe(false);}
    expect(applied.generationData?.originalDirections).toEqual(before.directions);expect(applied.generationData?.records[0].directions).toEqual(r.directions);expect(applied.generationData?.applications[0]).toMatchObject({directionId:'1',revisionId:applied.session.history.length});
    const restored=restore(applied.session,before.session.history.length);expect(restored.current.decisions).toEqual(before.session.current.decisions);expect(applied.generationData?.records).toHaveLength(1);
  });
  it.each(['failed','cancelled','budget-exceeded','api-unavailable','interrupted'] as const)('keeps creative data on %s and retains its provenance',async status=>{
    const {store,id,storage}=await setup();const before=structuredClone(store.getSnapshot().library.projects[0]);const r=record(before,status);store.recordGeneration(id,r);await store.settled();expect(store.getSnapshot().library.projects[0].session).toEqual(before.session);expect(decodeLibrary(storage.raw!).library.projects[0].generationData?.records[0].status).toBe(status);expect(()=>store.applyGeneratedProposal(id,r.id,'0')).toThrow();
  });
  it('validates lifecycle, imported metadata versions, tokens and failed response storage without overwriting originals',async()=>{
    const {store,id}=await setup();const p=store.getSnapshot().library.projects[0];const pending=record(p,'generating');store.recordGeneration(id,pending);store.recordGeneration(id,{...pending,status:'cancelled',finishedAt:'2026-12-18T00:00:14.000Z'});expect(()=>store.recordGeneration(id,{...pending,status:'success'})).toThrow();
    const valid={schemaVersion:1,originalDirections:p.directions,records:[record(p)],applications:[]};expect(validateGenerationData(valid,p.session.history.length).records).toHaveLength(1);
    for(const bad of [{...valid,schemaVersion:99},{...valid,records:[{...valid.records[0],model:'bad'}]},{...valid,records:[{...valid.records[0],usage:{...fixture.usage,inputTokens:-1}}]},{...valid,records:[{...valid.records[0],status:'failed'}]},{...valid,applications:[{generationId:valid.records[0].id,directionId:'missing',revisionId:1,at:'2026-12-18T00:00:00.000Z'}]}])expect(()=>validateGenerationData(bad,1)).toThrow();
  });
  it('keeps pending brief edits, all-locked approvals and original sets safe during application',async()=>{
    const {store,id}=await setup();const p=store.getSnapshot().library.projects[0];let session=approve(p.session);for(const k of elements)session=setLock(session,k,true);store.updateCreative(id,session,draftFor(session));const current=store.getSnapshot().library.projects[0];const r=record(current);store.recordGeneration(id,r);store.applyGeneratedProposal(id,r.id,'2');expect(store.getSnapshot().library.projects[0].session).toEqual(session);expect(store.getSnapshot().library.projects[0].generationData?.applications).toHaveLength(0);
    store.updateCreative(id,session,{...draftFor(session),note:'Unsaved note'});expect(()=>store.applyGeneratedProposal(id,r.id,'1')).toThrow(/pending/);
  });
  it('accepts legacy backups without inventing Live provenance and rejects incompatible extensions safely',async()=>{
    const {store,id}=await setup();const legacy=JSON.parse(store.export(id));expect(parseBackup(JSON.stringify(legacy)).generationData).toBeUndefined();legacy.project.generationData={schemaVersion:99};expect(()=>store.import(JSON.stringify(legacy))).toThrow();expect(store.getSnapshot().library.projects).toHaveLength(1);
  });
});
it('has a closed three-model catalogue with model-specific policy bounds and verified cost calculations',()=>{
  expect(Object.keys(MODELS)).toHaveLength(3);expect(isModelId('constructor')).toBe(false);expect(isModelId('claude-opus-5-5')).toBe(true);
  expect(estimateUsd('claude-opus-5-5',8192,4096)).toBe(.114688);expect(estimateUsd('claude-sonnet-5-5',8192,4096)).toBe(.057344);
  expect(modelLimits('claude-haiku-5-5',32000,8192)).toEqual({maxInput:8192,maxOutput:4096});expect(modelLimits('claude-sonnet-5-5',32000,8192)).toEqual({maxInput:12288,maxOutput:6144});expect(modelLimits('claude-opus-5-5',32000,8192)).toEqual({maxInput:16384,maxOutput:8192});
});
