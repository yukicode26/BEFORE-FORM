import { useEffect, useRef, useState } from 'react';
import { Button, Checkbox, Dialog, Select, Textarea } from '../../components';
import { hasDraftEdits, type SavedProject } from '../application/model';
import type { ProjectStore } from '../application/store';
import { elements, labels, previewRemix, valueText, type Element } from '../fieldnotes-refined/domain';
import { remixSources } from '../application/remixSources';
import { mockRefinementService, refinementValues, type RefinementRecord } from './refinement';
import { parseRefinementRequest } from './refinementProtocol';
import { liveRefinementService } from './refinementService';
import { AIError } from './protocol';
import { MODELS, type ModelId } from './models';
import type { ServerStatus } from './service';
export type RefinementFocus = { serial: number; purpose: 'refine'|'remix' } | null;
export function RefinementPanel({ project, store, mode, model, status, maximum, blocked, generationBusy, onBusy, refreshUsage, focus }: {
  project: SavedProject; store: ProjectStore; mode: 'mock'|'live'; model: ModelId; status?: ServerStatus;
  maximum: number; blocked: boolean; generationBusy: boolean; onBusy: (busy:boolean)=>void; refreshUsage:()=>void; focus:RefinementFocus;
}) {
  const records=project.refinementData?.records??[];
  const [purpose,setPurpose]=useState<'refine'|'remix'>('refine');
  const [requested,setRequested]=useState<Element[]>([...elements]);
  const [feedback,setFeedback]=useState('');
  const [language,setLanguage]=useState<'en'|'ja'>(()=>records.at(-1)?.request.outputLanguage??'en');
  const [visible,setVisible]=useState(()=>records.at(-1)?.id??'');
  const [accepted,setAccepted]=useState<Element[]>([]);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState('Ready to refine. Your working direction changes only after acceptance.');
  const [fail,setFail]=useState(false);
  const running=useRef(false),controller=useRef<AbortController|null>(null),details=useRef<HTMLDetailsElement>(null),heading=useRef<HTMLHeadingElement>(null);
  const initial=useRef({project,store});
  useEffect(()=>{
    for(const r of initial.current.project.refinementData?.records??[]) if(r.status==='generating') {
      const latest=initial.current.store.getSnapshot().library.projects.find(p=>p.id===initial.current.project.id)?.refinementData?.records.find(x=>x.id===r.id);
      if(latest?.status==='generating')initial.current.store.recordRefinement(initial.current.project.id,{...latest,status:'interrupted',finishedAt:new Date().toISOString(),message:'Interrupted before saving a result. A Live request may still be billed; check usage.'});
    }
    return()=>controller.current?.abort();
  },[]);
  useEffect(()=>{if(focus){if(details.current)details.current.open=true;queueMicrotask(()=>{setPurpose(focus.purpose);heading.current?.focus();});}},[focus]);
  const current=project.session.current, selected=requested.filter(k=>!current.locks[k]);
  const record=records.find(r=>r.id===visible);
  const allLocked=elements.every(k=>current.locks[k]);
  const complete=!!current.project.idea.trim()&&current.project.answers.every(a=>a.trim())&&!hasDraftEdits(project);
  const stale=!!record && record.baseRevision!==project.session.history.length;
  const ready=complete && !!feedback.trim() && selected.length>0 && !busy && !generationBusy && !(mode==='live'&&blocked);
  async function generate() {
    if(running.current||!ready)return;
    const decisions=purpose==='remix'?previewRemix(project.session,project.editor.selections,remixSources(project)):current.decisions;
    let request;
    try { request=parseRefinementRequest({operation:'refine-direction',requestId:crypto.randomUUID(),model,brief:current.project,context:refinementValues(decisions),locks:current.locks,requested:selected,feedback,constraints:current.note,outputLanguage:language,purpose}); } catch(e) {setNotice(e instanceof Error?e.message:'Invalid creative context.');return;}
    const pending:RefinementRecord={id:request.requestId,projectId:project.id,baseRevision:project.session.history.length,baseline:structuredClone(current.decisions),request,startedAt:new Date().toISOString(),finishedAt:null,mode,status:'generating',result:null,usage:null,message:'',disposition:'pending',accepted:[],appliedRevision:null};
    running.current=true;controller.current=new AbortController();setBusy(true);onBusy(true);setNotice('Generating a separate proposal…');
    try {
      store.recordRefinement(project.id,pending);await store.settled();
      const saved=store.getSnapshot();if(mode==='live'&&(saved.dirty||saved.blocked||saved.error))throw new AIError('storage','Resolve saving before Live refinement.');
      const service=mode==='mock'?mockRefinementService(fail):liveRefinementService(status!);
      const response=await service.propose(request,controller.current.signal);
      if(controller.current.signal.aborted)throw new DOMException('Cancelled','AbortError');
      const result={changes:response.changes,rationale:response.rationale};
      store.recordRefinement(project.id,{...pending,status:'success',finishedAt:new Date().toISOString(),result,usage:response.usage??null,message:'Proposal saved separately. Review and accept only the changes you want.'});
      setVisible(pending.id);setAccepted([...selected]);setNotice('Success — refinement saved. Your working direction is unchanged.');
    } catch(e) {
      const cancelled=controller.current.signal.aborted;
      const message=cancelled?'Cancelled. A Live request may still be billed. Your working direction is unchanged.':e instanceof Error?e.message:'Refinement failed. Nothing was applied.';
      try{store.recordRefinement(project.id,{...pending,status:cancelled?'cancelled':'failed',finishedAt:new Date().toISOString(),message});}catch{/* Keep the original saved data and storage recovery feedback. */}
      setVisible(pending.id);setAccepted([]);setNotice(message);
    } finally {running.current=false;setBusy(false);onBusy(false);if(mode==='live')refreshUsage();}
  }
  function decide(keys:Element[]|null){if(!record)return;try{store.decideRefinement(project.id,record.id,keys);setNotice(keys?'Accepted as a new version. Review changed decisions before handoff.':'Proposal rejected. Working direction unchanged.');}catch(e){setNotice((e as Error).message);}}
  return <section className="refinement-panel" aria-label="Selective creative refinement"><details ref={details} open={records.length>0||undefined}><summary>Refine selected elements <span>{mode==='mock'?'Mock — simulated AI':'Live — Claude'} · {records.length} saved attempts</span></summary>
    <h3 ref={heading} tabIndex={-1}>A considered next step.</h3><p>Keep what works. Request a separate proposal for selected elements, or improve the coherence of your pending manual remix. No change is applied automatically.</p>
    <div className="actions"><label>Refinement operation<Select value={purpose} disabled={busy} onChange={e=>setPurpose(e.target.value as 'refine'|'remix')}><option value="refine">Refine current direction</option><option value="remix">Refine pending remix coherence</option></Select></label><label>Project output language<Select value={language} disabled={busy} onChange={e=>setLanguage(e.target.value as 'en'|'ja')}><option value="en">English</option><option value="ja">日本語</option></Select></label></div>
    <p>English and Japanese feedback are supported. Descriptions use the selected output language; the brief is kept unchanged. Mock examples are deterministic and do not interpret feedback.</p>
    <fieldset disabled={busy||generationBusy}><legend>Elements to propose</legend><div className="refinement-elements">{elements.map(k=><Checkbox key={k} label={`${labels[k]}${current.locks[k]?' · Locked in working direction':''}`} checked={requested.includes(k)&&!current.locks[k]} disabled={current.locks[k]} onChange={e=>setRequested(v=>e.target.checked?[...v,k]:v.filter(x=>x!==k))}/>)}</div></fieldset>
    {allLocked&&<p>All five elements are locked. Unlock an element in Studio before refining.</p>}
    <label htmlFor="refinement-feedback">Requested creative changes — English or Japanese</label><Textarea id="refinement-feedback" value={feedback} maxLength={2000} rows={3} disabled={busy} onChange={e=>setFeedback(e.target.value)} placeholder="Make the layout calmer, while keeping the evening atmosphere."/>
    <p>{MODELS[model].label} · {mode==='mock'?'Simulated response · $0.00.':`Maximum live estimate $${(Math.ceil(maximum*1e6)/1e6).toFixed(6)} USD. Uses the same server budget and request limit.`} Model and mode are selected above.</p>
    {!complete&&<p id="refinement-context-help">Before proposing changes: {!current.project.idea.trim()&&'add and save your idea in Brief; '}{current.project.answers.some(a=>!a.trim())&&`complete and save ${current.project.answers.filter(a=>!a.trim()).length} remaining discovery answer(s) in Discover; `}{hasDraftEdits(project)&&'save your pending project context or creative feedback; '}then return here. Mock needs project context, not Live Mode or API credit.</p>}{mode==='live'&&blocked&&<p>Live refinement is unavailable or blocked by the existing budget/request limit. No limit is raised here.</p>}
    <div className="actions"><Button disabled={!ready} aria-describedby={!complete?"refinement-context-help":undefined} onClick={()=>void generate()}>{busy?'Refining selected elements…':'Propose selected changes'}</Button>{busy&&<Button variant="secondary" onClick={()=>controller.current?.abort()}>Cancel refinement</Button>}</div>
    {busy&&<p>Cancellation may not prevent provider billing. Your working direction remains unchanged.</p>}<p role="status" className="refinement-status">{notice}</p>
    <label>Saved refinement<Select value={visible} disabled={busy} onChange={e=>{setVisible(e.target.value);const r=records.find(r=>r.id===e.target.value);setAccepted(r?.request.requested??[]);}}><option value="">Choose a saved attempt</option>{records.toReversed().map(r=><option key={r.id} value={r.id}>{r.mode==='mock'?'Mock':'Live'} · {MODELS[r.request.model].label} · {new Date(r.startedAt).toLocaleString('en-AU')} · {r.status} · {r.disposition}</option>)}</Select></label>
    {record&&<section className="proposal-comparison" aria-label="Before and after refinement"><h3>Before &amp; proposed changes</h3><p>{record.mode==='mock'?'Simulated refinement — no model call':'Live Claude refinement'} · {MODELS[record.request.model].label} · {record.status} · {record.disposition}{record.usage?` · ${record.usage.inputTokens} input / ${record.usage.outputTokens} output tokens · estimated $${record.usage.estimatedUsd.toFixed(6)} USD`:record.mode==='mock'?' · $0.00':' · Usage unknown; inspect server ledger'}</p><p>Feedback: {record.request.feedback}</p><p>Output language: {record.request.outputLanguage==='ja'?'日本語':'English'} · {record.request.purpose==='remix'?'Remix coherence':'Selective refinement'}</p>
      {record.result?<><p><strong>AI rationale:</strong> {record.result.rationale}</p><div className="proposal-comparison-head" aria-hidden="true"><span>Element</span><span>Before — v{record.baseRevision}</span><span>Proposed</span></div>{elements.map(k=>{
        const changed=Object.hasOwn(record.result!.changes,k),value=record.result!.changes[k];
        return <div className="proposal-comparison-row" key={k}><strong>{labels[k]} · {record.request.locks[k]?'Locked — preserved':changed?'Proposed change':'Preserved'}{current.locks[k]&&!record.request.locks[k]?' · Now locked':''}</strong><p>{valueText(record.baseline[k])}</p><div><p>{changed?valueText({value,source:'Proposal'} as typeof record.baseline[Element]):valueText(record.baseline[k])}</p>{changed&&record.disposition==='pending'&&<Checkbox label={`Accept ${labels[k].toLowerCase()}`} checked={accepted.includes(k)&&!current.locks[k]} disabled={busy||current.locks[k]||stale} onChange={e=>setAccepted(v=>e.target.checked?[...v,k]:v.filter(x=>x!==k))}/>}</div></div>;
      })}{record.disposition==='pending'&&<>{stale&&<p>Your working direction changed since v{record.baseRevision}. This saved proposal stays available; generate a fresh proposal to apply changes.</p>}<div className="actions"><Dialog triggerLabel="Review selected changes" title="Accept these selected creative changes?" description="Only selected unlocked elements will change. Existing approvals for changed choices are cleared. A new version is saved; previous versions remain available.">{close=><div className="bf refined application-dialog"><p>{accepted.filter(k=>!current.locks[k]).map(k=>labels[k]).join(', ')||'No unlocked changes selected.'}</p><div className="actions"><Button disabled={busy||stale||hasDraftEdits(project)||!accepted.some(k=>!current.locks[k])} onClick={()=>{decide(accepted.filter(k=>!current.locks[k]));close();}}>Accept selected changes</Button><Button variant="secondary" onClick={close}>Keep reviewing</Button></div></div>}</Dialog><Button variant="secondary" disabled={busy} onClick={()=>decide(null)}>Reject proposal</Button></div></>}{record.appliedRevision&&<p>Accepted elements: {record.accepted.map(k=>labels[k]).join(', ')} · saved as v{record.appliedRevision}. Restore previous versions in History.</p>}</>:<p>{record.message||'Generation in progress. No creative changes applied.'}</p>}
    </section>}
    {import.meta.env.DEV&&mode==='mock'&&<div className="refinement-demo"><Checkbox label="Simulate refinement error" checked={fail} disabled={busy} onChange={e=>setFail(e.target.checked)}/></div>}
  </details></section>;
}
