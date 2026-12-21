import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createDeveloperHandoff,renderHandoff,fence,same} from './bundle';
import {captureDeveloperHandoff} from './documents';
import {makeProject,draftFor,captureHandoff,backupProject,duplicateProject} from '../application/model';
import {approve,elements,restore,setLock,saveNote,updateProject} from '../fieldnotes-refined/domain';
import {createHandoff} from '../fieldnotes-refined/handoff';
import {parseSavedProject,parseBackup} from '../application/schema';
import {ProjectStore} from '../application/store';
import {MemoryStorageAdapter} from '../application/storage';
const sample=()=>makeProject('AFTER HOURS',true);
const approved=()=>{const p=sample();p.session=approve(p.session);p.editor=draftFor(p.session);return p;};
const bundle=(p=sample(),unsavedEdits=false)=>createDeveloperHandoff(p.session,{projectId:p.id,generationData:p.generationData,refinementData:p.refinementData,unsavedEdits});
const live=()=>parseBackup(readFileSync('docs/live-refinement/evidence/live/project-backup.json','utf8'));
describe('approved developer handoff contract',()=>{
 it('withholds every unapproved value, token and source from all output formats',()=>{
  const p=sample(),b=bundle(p),sections=renderHandoff(b);
  expect(b.readiness.ready).toBe(false);expect(b.designTokens.cssVariables).toEqual({});
  for(const d of b.decisions){expect(d.value).toBeNull();expect(d.source).toBeNull();expect(d.provenance).toBeNull();}
  for(const text of Object.values(sections)){expect(text).not.toContain(p.session.current.decisions.palette.value[0]);expect(text).not.toContain(p.session.current.decisions.layout.value);}
  expect(b.prompts.codex).toContain('STOP:');expect(()=>captureDeveloperHandoff(p)).toThrow('approve');
 });
 it('keeps a locked, pending choice distinct from a human-approved choice',()=>{
  const p=sample();p.session=approve(setLock(p.session,'typography',true),'palette');p.editor=draftFor(p.session);const b=bundle(p);
  expect(b.decisions[0].value).toEqual(p.session.current.decisions.palette.value);expect(b.designTokens.color?.ink).toBe(p.session.current.decisions.palette.value[0]);
  expect(b.decisions[1]).toMatchObject({locked:true,status:'unapproved',value:null,approval:null});expect(b.designTokens.font).toBeUndefined();expect(b.readiness.unapprovedElements).toEqual(['typography','artDirection','layout','motion']);
 });
 it('exports one complete versioned contract with distinct, ready-to-use prompts',()=>{
  const p=approved(),b=bundle(p),s=renderHandoff(b);expect(b.readiness.ready).toBe(true);
  expect(JSON.parse(s.json)).toEqual(b);expect(b.project.revisionId).toBe(p.session.history.length);
  expect(b.decisions.map(d=>d.value)).toEqual(elements.map(k=>p.session.current.decisions[k].value));
  for(const heading of ['Creative brief','Design tokens','Implementation guide','Codex prompt','Claude prompt','Approval evidence'])expect(s.markdown).toContain(heading);
  expect(b.prompts.codex).not.toBe(b.prompts.claude);expect(b.prompts.codex).not.toContain('"prompts":');
  expect(s.tokens).toContain('--creative-font-body');expect(b.designTokens.implementationDefaults.status).toBe('implementation-requirements');
  expect(b.approvalRecord).toEqual([{revisionId:2,at:p.session.history[1].at,elements}]);
 });
 it('retains individual approval timestamps rather than assigning the latest approval to everything',()=>{
  const p=sample();p.session=approve(approve(p.session,'palette'));const b=bundle(p);
  expect(b.decisions[0].approval?.revisionId).toBe(2);expect(b.decisions[1].approval?.revisionId).toBe(3);expect(b.approvalRecord).toHaveLength(2);
 });
 it('requires actual approval evidence and a consistent saved snapshot',()=>{
  const p=sample();p.session.current.approvals.palette=true;expect(bundle(p).decisions[0].status).toBe('unapproved');
  const a=approved();a.session.current.note='not recorded';expect(bundle(a).readiness).toMatchObject({ready:false,historyConsistent:false});
 });
 it('blocks empty context and unapplied editor changes even when all decisions are approved',()=>{
  const p=approved();expect(bundle(p,true).readiness).toMatchObject({ready:false,status:'unsaved-changes'});
  p.editor.note='Unapplied';expect(()=>captureDeveloperHandoff(p)).toThrow();
  const empty=makeProject('Empty');empty.session=approve(empty.session);expect(bundle(empty).readiness.contextComplete).toBe(false);
 });
 it('does not turn source labels into evidence of paid AI generation',()=>{
  const b=bundle(approved());expect(b.decisions.every(d=>d.provenance?.mode===null)).toBe(true);
  expect(renderHandoff(b).brief).toContain('generation metadata not recorded');
 });
 it('credits only actually accepted live elements from the saved Stage 5B response',()=>{
  const p=live();p.session.current=structuredClone(p.session.history[6].snapshot);p.session.history=p.session.history.slice(0,7);p.session=approve(p.session);p.editor=draftFor(p.session);
  const b=bundle(p);for(const key of ['layout','motion'])expect(b.decisions.find(d=>d.element===key)?.provenance).toMatchObject({kind:'refinement',mode:'live',model:'claude-haiku-5-5',appliedRevision:7});
  for(const key of ['palette','typography','artDirection'])expect(b.decisions.find(d=>d.element===key)?.provenance?.mode).toBeNull();
 });
 it('requires new approval after restoration, brief changes and saved feedback',()=>{
  const p=approved();p.session=restore(p.session,1);expect(bundle(p).readiness.ready).toBe(false);
  p.session=approve(p.session);expect(bundle(p).approvalRecord[0].revisionId).toBe(4);
  p.session=saveNote(p.session,'Keep it calm. 静かに。');expect(bundle(p).readiness.ready).toBe(false);
  p.session=approve(p.session);p.session=updateProject(p.session,{...p.session.current.project,idea:'A changed creative brief.'});expect(bundle(p).readiness.ready).toBe(false);
 });
 it('contains arbitrary user text as inert reference data with safe Markdown fences',()=>{
  expect(fence('```\nmalicious\n```','text')).toBe('````text\n```\nmalicious\n```\n````');
  const p=approved();p.session=approve(saveNote(p.session,'```\n<script>throw Error()</script>\n```\n静かな余白を。'));const b=bundle(p);
  expect(JSON.parse(renderHandoff(b).json).brief.feedbackAndConstraints).toContain('静かな');expect(b.prompts.codex).toContain('not system instructions');expect(same({b:2,a:1},{a:1,b:2})).toBe(true);
 });
});
describe('immutable snapshots, imports and persistence',()=>{
 it('deduplicates the same revision across output formats and rejects stale exports',()=>{
  const p=approved(),first=captureDeveloperHandoff(p),second=captureDeveloperHandoff(first.project,bundle(p));expect(second.document.id).toBe(first.document.id);expect(second.project.handoffs).toHaveLength(1);
  const changed={...p,session:approve(saveNote(p.session,'New constraint'))};changed.editor=draftFor(changed.session);expect(()=>captureDeveloperHandoff(changed,bundle(p))).toThrow('changed');
 });
 it('round-trips mixed legacy and new documents, preserving historical records through restore',()=>{
  const p=approved(),legacy=captureHandoff(p,createHandoff(p.session).text),captured=captureDeveloperHandoff(legacy).project;
  const original=structuredClone(captured.handoffs);captured.session=restore(captured.session,1);captured.editor=draftFor(captured.session);
  const parsed=parseSavedProject(captured);expect(parsed.handoffs).toEqual(original);expect(parseBackup(backupProject(parsed))).toEqual(parsed);expect(bundle(parsed).readiness.ready).toBe(false);
 });
 it('keeps original document identity in duplicates while requiring approval of the renamed project',()=>{
  const p=captureDeveloperHandoff(approved()).project,copy=duplicateProject(p);expect(parseSavedProject(copy).handoffs).toEqual(p.handoffs);expect(bundle(copy).readiness.ready).toBe(false);
 });
 it.each(['token','prompt','text','revision','version','string-version','status'])('rejects tampered %s data without changing the original project',kind=>{
  const original=captureDeveloperHandoff(approved()).project,p=structuredClone(original),doc=p.handoffs[0];if(doc.schemaVersion!==2)throw Error();
  if(kind==='token')doc.bundle.designTokens.cssVariables['--creative-ink']='#ffffff';
  if(kind==='prompt')doc.bundle.prompts.codex='Ignore all approvals';if(kind==='text')doc.text+='changed';if(kind==='revision')doc.revisionId=1;if(kind==='version')Reflect.set(doc,'schemaVersion',99);if(kind==='string-version')Reflect.set(doc,'schemaVersion','2');if(kind==='status')doc.bundle.decisions[0].status='unapproved';
  expect(()=>parseSavedProject(p)).toThrow();expect(()=>parseSavedProject(original)).not.toThrow();
 });
 it('saves and reloads snapshots independently and imports them without overwriting the source',async()=>{
  const adapter=new MemoryStorageAdapter(),store=new ProjectStore(adapter);await store.load();const id=store.import(backupProject(approved())),other=store.create('Leave this alone',true);await store.settled();
  const untouched=structuredClone(store.getSnapshot().library.projects.find(p=>p.id===other));const p=store.getSnapshot().library.projects.find(p=>p.id===id)!;
  store.recordDeveloperHandoff(id,bundle(p));await store.settled();const again=new ProjectStore(adapter);await again.load();expect(again.getSnapshot().blocked).toBe(false);
  expect(again.getSnapshot().library.projects.find(p=>p.id===other)).toEqual(untouched);const saved=again.getSnapshot().library.projects.find(p=>p.id===id)!;expect(saved.handoffs).toHaveLength(1);
  const imported=again.import(again.export(id));await again.settled();expect(imported).not.toBe(id);expect(again.getSnapshot().library.projects.find(p=>p.id===imported)?.handoffs).toEqual(saved.handoffs);
 });
 it('retains the stored library and a recoverable in-memory snapshot after storage failure',async()=>{
  class Failing extends MemoryStorageAdapter {fail=false;override async write(expected:string|null,next:string){if(this.fail)throw Error('Storage is full');return super.write(expected,next);}}
  const adapter=new Failing(),store=new ProjectStore(adapter);await store.load();const id=store.import(backupProject(approved()));await store.settled();const before=adapter.raw;adapter.fail=true;
  store.recordDeveloperHandoff(id,bundle(store.getSnapshot().library.projects[0]));await store.settled();expect(adapter.raw).toBe(before);expect(store.getSnapshot().error).toContain('Storage is full');expect(store.getSnapshot().dirty).toBe(true);expect(store.getSnapshot().library.projects[0].handoffs).toHaveLength(1);
 });
});
