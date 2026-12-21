import {useId,useState,type ReactNode} from 'react';
import {Button,Select} from '../../components';
import type {SavedProject} from '../application/model';
import type {ProjectStore} from '../application/store';
import {createDeveloperHandoff,renderHandoff,type HandoffView} from './bundle';
import './handoff.css';
const views:Record<HandoffView,string>={markdown:'Complete handoff (Markdown)',brief:'Creative brief',tokens:'Design tokens',implementation:'Implementation guide',codex:'Codex prompt',claude:'Claude prompt',json:'Complete handoff (JSON)'};
export function DeveloperHandoff({project,store,unsaved,storageReady,reviewControl}:{project:SavedProject;store:ProjectStore;unsaved:boolean;storageReady:boolean;reviewControl:ReactNode}) {
 const [view,setView]=useState<HandoffView>('markdown'),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');const id=useId();
 const bundle=createDeveloperHandoff(project.session,{projectId:project.id,generationData:project.generationData,refinementData:project.refinementData,unsavedEdits:unsaved}),sections=renderHandoff(bundle),ready=bundle.readiness.ready;
 async function output(format:'copy'|'md'|'json'|'txt'){
  if(!ready||!storageReady||busy)return;
  setBusy(true);setNotice('');let snapshotSaved=false;
  try{
   await store.settled();const document=store.recordDeveloperHandoff(project.id,bundle);await store.settled();const state=store.getSnapshot();if(state.dirty||state.blocked||state.error)throw new Error('The handoff snapshot could not be saved. Resolve the project storage message before exporting.');snapshotSaved=true;
   const saved=renderHandoff(document.bundle);
   if(format==='copy'){try{await navigator.clipboard.writeText(saved[view]);}catch{throw new Error('Clipboard unavailable. The approved snapshot is saved; download Markdown or JSON, or select and copy the preview manually.');}setNotice(`Copied ${views[view]} from approved v${document.revisionId}.`);}
   else{
    const text=format==='json'?saved.json:saved.markdown,mime=format==='json'?'application/json':format==='md'?'text/markdown;charset=utf-8':'text/plain;charset=utf-8';
    const slug=document.bundle.project.name.normalize('NFKC').replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,70)||'project';
    const url=URL.createObjectURL(new Blob([text],{type:mime})),link=window.document.createElement('a');link.href=url;link.download=`before-form-${slug}-v${document.revisionId}.${format}`;window.document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),0);setNotice(`Downloaded approved v${document.revisionId} as .${format}.`);
   }
  }catch(e){setNotice(`${snapshotSaved?'': 'Nothing was exported. '}${e instanceof Error?e.message:'The export could not be completed. Your project is unchanged.'}`);}
  finally{setBusy(false);}
 }
 const copyLabel=view==='markdown'?'Copy approved handoff':view==='codex'?'Copy Codex prompt':view==='claude'?'Copy Claude prompt':`Copy ${views[view].toLowerCase()}`;
 return <div className="refined-handoff developer-handoff"><aside><p className="eyebrow">DEVELOPER HANDOFF · v{bundle.project.revisionId}</p><h2>{ready?'Ready for the next hands.':'A few decisions to make.'}</h2><p>{ready?'One approved revision supplies the brief, tokens, implementation guide and both coding-agent prompts. Export does not grant deployment permission.':'Unapproved creative values are withheld. Save your brief and feedback, then approve all five current decisions to enable export.'}</p>
  <ul className="handoff-checks">{bundle.decisions.map(d=><li key={d.element}><span aria-hidden="true">{d.status==='approved'?'✓':'○'}</span><span>{d.label}{d.locked&&<small>Locked</small>}</span><strong>{d.status==='approved'?'Approved':'Pending'}</strong></li>)}</ul>
  <p>Locks preserve values; human approval is separate. Restored or changed choices need a new review.</p>
  {!bundle.readiness.contextComplete&&<p className="handoff-blocker">Complete and save the brief and all three discovery answers first.</p>}{unsaved&&<p className="handoff-blocker">Save or discard pending context and feedback edits before exporting.</p>}{!storageReady&&<p className="handoff-blocker">Wait for project saving to finish, or resolve the storage message. Project JSON backup remains available above.</p>}
  <div className="actions"><Button disabled={!ready||!storageReady||busy} onClick={()=>void output('copy')}>{copyLabel}</Button><Button variant="secondary" disabled={!ready||!storageReady||busy} onClick={()=>void output('md')}>Download Markdown</Button><Button variant="secondary" disabled={!ready||!storageReady||busy} onClick={()=>void output('json')}>Download JSON</Button><Button variant="secondary" disabled={!ready||!storageReady||busy} onClick={()=>void output('txt')}>Download approved .txt</Button>{reviewControl}</div>
  <p role="status" aria-live="polite">{busy?'Preparing your approved export…':notice}</p><p>Markdown and JSON contain the same approved contract. Developer-handoff JSON is for coding agents; use Export project JSON for a complete restorable notebook backup.</p>
  <details className="saved-handoffs"><summary>Saved handoff snapshots · {project.handoffs.length}</summary><ul>{project.handoffs.toReversed().map(d=><li key={d.id}>v{d.revisionId} · {d.schemaVersion===2?'Developer package':'Legacy brief'} · <time dateTime={d.createdAt}>{new Date(d.createdAt).toLocaleString('en-AU')}</time>{d.revisionId!==bundle.project.revisionId?' · Historical; current decisions need their own approval.':''}</li>)}</ul></details>
 </aside><section className="handoff-output" aria-label="Developer handoff preview"><label htmlFor={id}>Preview section</label><Select id={id} value={view} disabled={busy} onChange={e=>setView(e.target.value as HandoffView)}>{Object.entries(views).map(([key,label])=><option key={key} value={key}>{label}</option>)}</Select><p className="handoff-preview-label">{views[view]} · v{bundle.project.revisionId} · {ready?'Approved':'Review required'}</p><pre tabIndex={0} aria-label="Structured developer handoff">{sections[view]}</pre></section></div>;
}
