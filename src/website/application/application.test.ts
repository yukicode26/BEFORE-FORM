import { describe, expect, it, vi } from 'vitest';
import { approve, createSession, regenerate, remix, restore, setLock, sources, type Element } from '../fieldnotes-refined/domain';
import { createHandoff } from '../fieldnotes-refined/handoff';
import { backupProject, captureHandoff, draftFor, makeProject, projectStatus } from './model';
import { decodeLibrary, parseBackup, parseSavedProject, parseSession } from './schema';
import { LocalStorageAdapter, MemoryStorageAdapter, STORAGE_KEY, StorageConflict } from './storage';
import { ProjectStore } from './store';
import { trackMockUsage } from './provider';
const picks = (id: string) => Object.fromEntries(['palette','typography','artDirection','layout','motion'].map(k => [k,id])) as Record<Element,string>;
async function setup(adapter = new MemoryStorageAdapter()) { const store = new ProjectStore(adapter); await store.load(); return { store, adapter }; }

describe('independent project management and automatic persistence', () => {
  it('starts empty and creates a reloadable named project without seeding over user data', async () => {
    const {store,adapter} = await setup();
    expect(store.getSnapshot().library.projects).toEqual([]);
    const id = store.create('My project'); await store.settled();
    expect(store.getSnapshot().dirty).toBe(false);
    expect(projectStatus(store.getSnapshot().library.projects[0])).toBe('Idea');
    const restored = await setup(adapter);
    expect(restored.store.getSnapshot().library.activeProjectId).toBe(id);
    expect(restored.store.getSnapshot().library.projects[0].session.current.project.name).toBe('My project');
  });
  it('renames, duplicates and deletes without affecting another project', async () => {
    const { store } = await setup();
    const id = store.create('First', true), other = store.create('Second', true);
    const originalOther = structuredClone(store.getSnapshot().library.projects[1]);
    store.rename(id,'Renamed'); const copy = store.duplicate(id);
    store.open(copy);
    store.rename(copy,'Independent copy');
    expect(store.getSnapshot().library.projects.find(p=>p.id===id)?.session.current.project.name).toBe('Renamed');
    expect(store.getSnapshot().library.projects.find(p=>p.id===other)).toEqual(originalOther);
    store.delete(copy); await store.settled();
    expect(store.getSnapshot().library.activeProjectId).toBeNull();
    expect(store.getSnapshot().library.projects.map(p=>p.id)).toEqual([id,other]);
  });
  it('persists locks, remix, approvals, history and uncommitted editor text across reload', async () => {
    const {store,adapter}=await setup(); const id=store.create('Creative',true);
    let session=setLock(createSession(),'palette',true);
    session=approve(remix(session,picks('1')));
    const editor=draftFor(session); editor.note='Not yet committed feedback'; editor.project.name='';
    store.updateCreative(id,session,editor); await store.settled();
    expect(store.getSnapshot().error).toBe('');
    const again=await setup(adapter); const p=again.store.getSnapshot().library.projects[0];
    expect(p.session).toEqual(session); expect(p.editor).toEqual(editor);
    expect(p.session.current.locks.palette).toBe(true);
    expect(p.session.current.decisions.palette).toEqual(sources[0].decisions.palette);
    expect(p.session.current.approvals.typography).toBe(true);
    expect(projectStatus(p)).toBe('Editing');
  });
  it('restores a historic version as a new unapproved draft and persists it', async () => {
    const {store,adapter}=await setup();const id=store.create('Restore',true);
    const approved=approve(setLock(createSession(),'motion',true));
    const restored=restore(approved,2);store.updateCreative(id,restored,draftFor(restored));await store.settled();
    const again=await setup(adapter),session=again.store.getSnapshot().library.projects[0].session;
    expect(session.current.locks.motion).toBe(true);expect(session.current.approvals.motion).toBe(false);
    expect(session.history.at(-1)?.restoredFrom).toBe(2);expect(session.history).toHaveLength(4);
  });
  it('ignores a late update for a deleted project and rejects invalid management inputs', async () => {
    const {store}=await setup();expect(()=>store.create(' ')).toThrow();
    const id=store.create('Valid');expect(()=>store.rename(id,'x'.repeat(121))).toThrow();
    store.delete(id);store.updateCreative(id,createSession(),draftFor(createSession()));
    expect(store.getSnapshot().library.projects).toHaveLength(0);
    expect(()=>store.open('missing')).toThrow();expect(()=>store.duplicate('missing')).toThrow();expect(()=>store.export('missing')).toThrow();
  });
  it('keeps approval history in a duplicate but requires review for its new name', async()=>{
    const p=makeProject('Approved',true);p.session=approve(p.session);p.editor=draftFor(p.session);
    const {store}=await setup();const id=store.import(backupProject(p));const copy=store.duplicate(id);
    const duplicate=store.getSnapshot().library.projects.find(p=>p.id===copy)!;
    expect(duplicate.session.current.approvals.palette).toBe(false);
    expect(duplicate.updatedAt).toBe(duplicate.createdAt);
    expect(duplicate.session.history.some(r=>r.kind==='approval')).toBe(true);
    expect(store.getSnapshot().library.projects.find(p=>p.id===id)?.session.current.approvals.palette).toBe(true);
  });
});
describe('validated complete JSON backups',()=>{
  it('round-trips exact history and approved handoffs without overwriting an existing project',async()=>{
    const {store,adapter}=await setup();const id=store.create('Backup',true);
    const session=approve(createSession());store.updateCreative(id,session,draftFor(session));
    const text=createHandoff(session).text;store.recordHandoff(id,text);
    const raw=store.export(id), imported=store.import(raw);await store.settled();
    const p=store.getSnapshot().library.projects.find(p=>p.id===imported)!;
    expect(imported).not.toBe(id);expect(p.session).toEqual(session);expect(p.handoffs[0].text).toBe(text);
    expect(p.session.current.approvals.palette).toBe(true);expect(decodeLibrary(adapter.raw!).library.projects).toHaveLength(2);
  });
  it('rejects malformed, oversized, incompatible and incomplete files without changing the library',async()=>{
    const {store}=await setup();store.create('Keep',true);const before=structuredClone(store.getSnapshot().library);
    for(const raw of ['bad','{}','x'.repeat(5*1024*1024+1),JSON.stringify({format:'before-form-project',schemaVersion:99}),JSON.stringify({format:'before-form-project',schemaVersion:2,exportedAt:new Date().toISOString(),project:{}})]) expect(()=>store.import(raw)).toThrow();
    expect(store.getSnapshot().library).toEqual(before);
  });
  it('accepts markup only as plain text and drops unsupported object properties',()=>{
    const p=makeProject('<script>globalThis.hacked=true</script>',true);
    const raw=JSON.parse(backupProject(p));raw.project.__protoPayload={polluted:true};
    const next=parseBackup(JSON.stringify(raw));expect(next.session.current.project.name).toContain('<script>');
    expect(next).not.toHaveProperty('__protoPayload');expect(({} as Record<string,unknown>).polluted).toBeUndefined();
  });
  it('rejects detached approvals, inconsistent snapshots, tampered locked history and handoff text',()=>{
    const p=makeProject('Tamper',true);
    const mismatch=structuredClone(p);mismatch.session.current.note='unrecorded';expect(()=>parseSavedProject(mismatch)).toThrow();
    const approval=structuredClone(p);approval.session.current.approvals.palette=true;approval.session.history[0].snapshot=structuredClone(approval.session.current);expect(()=>parseSavedProject(approval)).toThrow();
    const locked=setLock(createSession(),'palette',true),bad=structuredClone(locked);
    bad.current.decisions.palette=structuredClone(sources[1].decisions.palette);bad.history.push({id:3,kind:'regenerate',at:new Date().toISOString(),summary:'bad',changes:[],snapshot:structuredClone(bad.current)});expect(()=>parseSession(bad)).toThrow('locked');
    p.session=approve(p.session);p.editor=draftFor(p.session);const withHandoff=captureHandoff(p,createHandoff(p.session).text);
    withHandoff.handoffs[0].text+='tampered';expect(()=>parseSavedProject(withHandoff)).toThrow('handoff');
    expect(()=>captureHandoff(makeProject('Pending',true),'fake')).toThrow('Approve');
  });
  it('rejects invalid typography, missing prompts, duplicate source IDs and malformed usage',()=>{
    const p=makeProject('Validation',true);
    const candidates=[structuredClone(p),structuredClone(p),structuredClone(p),structuredClone(p)];
    candidates[0].session.current.decisions.typography.value.body='';
    candidates[1].discoveryQuestions[0].prompt='A different question';
    candidates[2].directions[1].id=candidates[2].directions[0].id;
    candidates[3].usage.push({id:'u',provider:'mock',outcome:'success',startedAt:'bad',finishedAt:'bad',inputTokens:null,outputTokens:null,cost:null});
    candidates.forEach(v=>expect(()=>parseSavedProject(v)).toThrow());
  });
});
describe('migration, corrupt data, conflicts and storage failures',()=>{
  it('migrates v1 in memory, retaining original bytes until explicit backed-up upgrade',async()=>{
    const adapter=new MemoryStorageAdapter(),p=makeProject('Old',true);
    p.session=approve(setLock(p.session,'palette',true));
    const old=JSON.stringify({schemaVersion:1,activeProjectId:p.id,projects:[{id:p.id,createdAt:p.createdAt,updatedAt:p.updatedAt,session:p.session}]});adapter.raw=old;
    const {store}=await setup(adapter);expect(store.getSnapshot().blocked).toBe(true);expect(adapter.raw).toBe(old);
    expect(store.getSnapshot().library.projects[0].session).toEqual(p.session);
    await store.recover();expect(adapter.archives).toEqual([old]);expect(JSON.parse(adapter.raw!).schemaVersion).toBe(2);expect(store.getSnapshot().blocked).toBe(false);
    const again=await setup(adapter);expect(again.store.getSnapshot().library.projects[0].session.current.approvals.palette).toBe(true);
  });
  it.each(['not JSON',JSON.stringify({schemaVersion:99,projects:[]})])('protects unsupported stored bytes: %s',async raw=>{
    const adapter=new MemoryStorageAdapter();adapter.raw=raw;const {store}=await setup(adapter);
    store.create('Memory project');await store.settled();expect(adapter.raw).toBe(raw);expect(store.getSnapshot().blocked).toBe(true);
    expect(parseBackup(store.export(store.getSnapshot().library.projects[0].id)).session.current.project.name).toBe('Memory project');
    await store.recover();expect(adapter.archives[0]).toBe(raw);expect(decodeLibrary(adapter.raw!).library.projects).toHaveLength(1);
  });
  it('keeps original bytes if recovery-copy creation fails',async()=>{
    const adapter=new MemoryStorageAdapter();adapter.raw='bad';adapter.archive=async()=>{throw new Error('quota');};
    const {store}=await setup(adapter);await store.recover();expect(adapter.raw).toBe('bad');expect(store.getSnapshot().blocked).toBe(true);
  });
  it('reports write failure, retains edits in memory and retries safely',async()=>{
    const adapter=new MemoryStorageAdapter(),write=adapter.write.bind(adapter);let fail=true;
    adapter.write=async(a,b)=>{if(fail)throw new Error('quota exceeded');await write(a,b);};
    const {store}=await setup(adapter),id=store.create('Unsaved',true);await store.settled();
    expect(store.getSnapshot().dirty).toBe(true);expect(store.getSnapshot().error).toContain('not saved');expect(adapter.raw).toBeNull();
    expect(parseBackup(store.export(id)).session.current.project.name).toBe('Unsaved');
    fail=false;await store.retry();expect(store.getSnapshot().dirty).toBe(false);expect(store.getSnapshot().error).toBe('');
  });
  it('protects externally changed data instead of overwriting another tab',async()=>{
    const adapter=new MemoryStorageAdapter(),first=await setup(adapter),second=await setup(adapter);
    first.store.create('First tab',true);await first.store.settled();const saved=adapter.raw;
    second.store.create('Second tab',true);await second.store.settled();
    expect(adapter.raw).toBe(saved);expect(second.store.getSnapshot().blocked).toBe(true);
    await second.store.recover();expect(adapter.raw).toBe(saved);
    await second.store.reload();expect(second.store.getSnapshot().library.projects[0].session.current.project.name).toBe('First tab');
  });
  it('reports read failure and can preserve a later-readable original during recovery',async()=>{
    const adapter=new MemoryStorageAdapter(),read=adapter.read.bind(adapter);let failed=true;
    adapter.read=async()=>{if(failed)throw new Error('denied');return read();};
    const {store}=await setup(adapter);expect(store.getSnapshot().error).toContain('untouched');
    store.create('Recovered',true);failed=false;await store.recover();expect(store.getSnapshot().blocked).toBe(false);expect(decodeLibrary(adapter.raw!).library.projects).toHaveLength(1);
  });
  it('serializes rapid edits and persists the latest state',async()=>{
    const {store,adapter}=await setup();const id=store.create('One');store.rename(id,'Two');store.rename(id,'Three');store.open(null);await store.settled();
    expect(decodeLibrary(adapter.raw!).library.projects[0].session.current.project.name).toBe('Three');expect(store.getSnapshot().dirty).toBe(false);
  });
  it('implements localStorage expected-value guards and unique recovery keys',async()=>{
    const data=new Map<string,string>();const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
    const adapter=new LocalStorageAdapter(()=>storage);await adapter.write(null,'original');
    await expect(adapter.write(null,'lost')).rejects.toBeInstanceOf(StorageConflict);expect(await adapter.read()).toBe('original');
    const key=await adapter.archive('original');expect(data.get(key)).toBe('original');expect(data.get(STORAGE_KEY)).toBe('original');
  });
});
describe('provider-neutral mock usage and locks',()=>{
  it('records mock success/failure without fabricated token or cost numbers',async()=>{
    const events:unknown[]=[];const request={project:createSession().current.project,decisions:sources[0].decisions,feedback:'',attempt:1};
    const success=trackMockUsage({propose:async()=>sources[1].decisions},e=>events.push(e));await success.propose(request,new AbortController().signal);
    const failure=trackMockUsage({propose:async()=>{throw new Error('failure');}},e=>events.push(e));await expect(failure.propose(request,new AbortController().signal)).rejects.toThrow();
    expect(events).toEqual([expect.objectContaining({provider:'mock',outcome:'success',cost:null,inputTokens:null}),expect.objectContaining({outcome:'failure'})]);
  });
  it('uses each project’s imported directions without changing another project or the originals', async()=>{
    const {store,adapter}=await setup();
    const originalId=store.create('Original',true);
    const custom=makeProject('Custom directions',true);
    custom.directions[1].decisions.palette.value=['#112233','#DDEEFF','#AABBCC','#FFFFFF'];
    const id=store.import(backupProject(custom));
    const mixed=remix(custom.session,picks('1'),custom.directions);
    store.updateCreative(id,mixed,draftFor(mixed,custom.directions));await store.settled();
    const again=await setup(adapter);
    expect(again.store.getSnapshot().library.projects.find(p=>p.id===id)?.session.current.decisions.palette.value[0]).toBe('#112233');
    expect(again.store.getSnapshot().library.projects.find(p=>p.id===originalId)?.session.current.decisions.palette.value[0]).toBe('#173D32');
    expect(sources[1].decisions.palette.value[0]).toBe('#182442');
  });
  it('keeps persisted locks authoritative when a provider changes every element',async()=>{
    const {store,adapter}=await setup();const id=store.create('Locked',true),session=setLock(createSession(),'typography',true);
    const next=await regenerate(session,trackMockUsage({propose:async()=>sources[2].decisions},e=>store.recordUsage(id,e)),new AbortController().signal);
    store.updateCreative(id,next,draftFor(next));await store.settled();const again=await setup(adapter),p=again.store.getSnapshot().library.projects[0];
    expect(p.session.current.decisions.typography).toEqual(sources[0].decisions.typography);expect(p.session.current.locks.typography).toBe(true);expect(p.usage).toHaveLength(1);
  });
  it('records cancellation and does not modify its request',async()=>{
    const record=vi.fn(),abort=new AbortController();abort.abort();
    const tracked=trackMockUsage({propose:async()=>sources[1].decisions},record);
    await expect(tracked.propose({project:createSession().current.project,decisions:sources[0].decisions,feedback:'',attempt:1},abort.signal)).rejects.toThrow();
    expect(record).toHaveBeenCalledWith(expect.objectContaining({outcome:'cancelled'}));
  });
});
