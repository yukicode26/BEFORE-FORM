import { expect, it } from 'vitest';
import { refinementHistoryFixture } from './refinementHistory.fixtures';
import { ProjectStore } from '../application/store';
import { draftFor } from '../application/model';
import { restore } from '../fieldnotes-refined/domain';
import { parseBackup } from '../application/schema';
it('creates exactly v6 for accepted Layout/Motion and preserves locks, unaccepted art and every previous version',async()=>{
 const {store,id,before,record}=await refinementHistoryFixture();expect(before.session.history).toHaveLength(5);
 store.decideRefinement(id,record.id,['layout','motion']);const p=store.getSnapshot().library.projects[0];
 expect(p.session.history.map(r=>r.id)).toEqual([1,2,3,4,5,6]);expect(p.session.history.slice(0,5)).toEqual(before.session.history);
 expect(p.refinementData!.records[0].appliedRevision).toBe(p.session.history.at(-1)!.id);
 for(const k of ['palette','typography','artDirection'] as const){expect(p.session.current.decisions[k]).toEqual(before.session.current.decisions[k]);expect(p.session.current.approvals[k]).toBe(true);}
 for(const k of ['layout','motion'] as const){expect(p.session.current.decisions[k].value).toBe(record.result!.changes[k]);expect(p.session.current.approvals[k]).toBe(false);}
 expect(p.session.current.locks).toEqual(before.session.current.locks);
});
it('retains accepted v6 across a fresh store/reload and backup, then restores v5 as v7 without losing v6',async()=>{
 const {store,id,adapter,before,record}=await refinementHistoryFixture();store.decideRefinement(id,record.id,['layout','motion']);await store.settled();
 const reloaded=new ProjectStore(adapter);await reloaded.load();const accepted=structuredClone(reloaded.getSnapshot().library.projects[0]);
 expect(reloaded.getSnapshot().blocked).toBe(false);expect(accepted.session.history.at(-1)!.id).toBe(6);expect(parseBackup(reloaded.export(id)).refinementData).toEqual(accepted.refinementData);
 const session=restore(accepted.session,5);reloaded.updateCreative(id,session,draftFor(session));await reloaded.settled();
 const after=new ProjectStore(adapter);await after.load();const p=after.getSnapshot().library.projects[0];expect(p.session.history.map(r=>r.id)).toEqual([1,2,3,4,5,6,7]);expect(p.session.history[5]).toEqual(accepted.session.history[5]);expect(p.session.current.decisions).toEqual(before.session.current.decisions);expect(p.session.current.locks).toEqual(before.session.current.locks);expect(Object.values(p.session.current.approvals).some(Boolean)).toBe(false);expect(p.session.history.at(-1)!.restoredFrom).toBe(5);
});
it('does not allow a delayed stale editor callback to truncate an accepted version or overwrite its editor',async()=>{
 const {store,id,before,record,adapter}=await refinementHistoryFixture();store.decideRefinement(id,record.id,['layout','motion']);await store.settled();const accepted=structuredClone(store.getSnapshot().library.projects[0]),bytes=adapter.raw;
 store.updateCreative(id,before.session,{...before.editor,note:'A delayed stale callback'});await store.settled();expect(store.getSnapshot().library.projects[0]).toEqual(accepted);expect(adapter.raw).toBe(bytes);expect(store.getSnapshot().error).toBe('');
});
it('rejects a divergent history branch while allowing editor changes based on the current accepted session',async()=>{
 const {store,id,before,record}=await refinementHistoryFixture();store.decideRefinement(id,record.id,['layout','motion']);const accepted=structuredClone(store.getSnapshot().library.projects[0]);
 const conflicting=restore(before.session,1);store.updateCreative(id,conflicting,draftFor(conflicting));expect(store.getSnapshot().library.projects[0]).toEqual(accepted);
 store.updateCreative(id,accepted.session,{...accepted.editor,note:'A current unsaved note'});expect(store.getSnapshot().library.projects[0].editor.note).toBe('A current unsaved note');expect(store.getSnapshot().library.projects[0].session).toEqual(accepted.session);
});
