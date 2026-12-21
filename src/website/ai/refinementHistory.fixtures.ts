import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { draftFor } from '../application/model';
import { approve, saveNote, setLock } from '../fieldnotes-refined/domain';
import { refinementValues, type RefinementRecord } from './refinement';
import { parseRefinementRequest } from './refinementProtocol';
// An isolated fictional project whose next accepted change must be exactly v6.
export async function refinementHistoryFixture() {
  const adapter=new MemoryStorageAdapter(),store=new ProjectStore(adapter);await store.load();
  const id=store.create('project7',true),project=store.getSnapshot().library.projects[0];
  let session=setLock(setLock(project.session,'palette',true),'typography',true);
  session=approve(saveNote(session,'Keep the approved palette and typography.'));
  store.updateCreative(id,session,draftFor(session));
  const before=structuredClone(store.getSnapshot().library.projects[0]);
  const request=parseRefinementRequest({operation:'refine-direction',requestId:crypto.randomUUID(),model:'claude-haiku-5-5',brief:session.current.project,context:refinementValues(session.current.decisions),locks:session.current.locks,requested:['artDirection','layout','motion'],feedback:'Explore layout and motion, preserving the rest.',constraints:session.current.note,outputLanguage:'en',purpose:'refine'});
  const at=new Date().toISOString();
  const record:RefinementRecord={id:request.requestId,projectId:id,baseRevision:5,baseline:structuredClone(session.current.decisions),request,startedAt:at,finishedAt:at,mode:'mock',status:'success',result:{changes:{artDirection:'An unaccepted art-direction alternative.',layout:'A new asymmetric layout with a clear reading order.',motion:'Short, user-triggered transitions with reduced-motion support.'},rationale:'A fixture for selective acceptance and history.'},usage:null,message:'Mock history fixture; no provider call.',disposition:'pending',accepted:[],appliedRevision:null};
  store.recordRefinement(id,record);await store.settled();return {adapter,store,id,before,record};
}
