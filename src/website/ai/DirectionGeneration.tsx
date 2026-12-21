import {localAiEnabled} from '../production/policy';
import { RefinementPanel, type RefinementFocus } from './RefinementPanel';
import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Select } from '../../components';
import { hasDraftEdits, type SavedProject } from '../application/model';
import { elements, labels, sources as startingSources, valueText, type Source } from '../fieldnotes-refined/domain';
import type { ProjectStore } from '../application/store';
import { getServerStatus, liveDirectionService, mockDirectionService, toSources, type ServerStatus } from './service';
import { AIError } from './protocol';
import { DEFAULT_MODEL, MODELS, estimateUsd, modelLimits, type ModelId } from './models';
import type { GenerationRecord, GenerationStatus } from './generation';
import './ai.css';
const stateLabels: Record<GenerationStatus | 'ready', string> = { ready: 'Ready to generate', generating: 'Generating three directions…', success: 'Success — proposals saved', cancelled: 'Cancelled', failed: 'Failed', 'budget-exceeded': 'Budget exceeded', 'api-unavailable': 'API unavailable', interrupted: 'Interrupted — review usage before another request' };
function DirectionCard({ source, selected, choose }: { source: Source; selected: boolean; choose?: () => void }) {
  return <article aria-label={source.name}><h3>{source.name}</h3><p>{source.rationale}</p><div className="generated-palette">{source.decisions.palette.value.map((c, i) => <span key={i}><i style={{ backgroundColor: c }} />{c}</span>)}</div><dl>{elements.filter(k=>k!=='palette').map(k=><div key={k}><dt>{labels[k]}</dt><dd>{valueText(source.decisions[k])}</dd></div>)}</dl>{choose && <Button variant="secondary" aria-pressed={selected} onClick={choose}>Inspect {source.name}</Button>}</article>;
}
export function DirectionGeneration({ project, store, focusOnMount = false, refinementFocus = null }: { project: SavedProject; store: ProjectStore; focusOnMount?: boolean; refinementFocus?: RefinementFocus }) {
  const records = project.generationData?.records ?? [];
  const [refinementBusy, setRefinementBusy] = useState(false);
  const [mode, setMode] = useState<'mock' | 'live'>('mock');
  const [model, setModel] = useState<ModelId>(DEFAULT_MODEL);
  const [status, setStatus] = useState<ServerStatus>();
  const [connection, setConnection] = useState('Live is unavailable until you check the local server.');
  const [phase, setPhase] = useState<GenerationStatus | 'ready'>('ready');
  const [notice, setNotice] = useState('');
  const [visible, setVisible] = useState(() => (focusOnMount ? records.findLast(r=>r.status==='success')?.id : undefined) ?? records.at(-1)?.id ?? 'legacy');
  const [selected, setSelected] = useState('');
  const [focusRequest, setFocusRequest] = useState(0);
  const [checking, setChecking] = useState(false);
  const running = useRef(false), controller = useRef<AbortController | undefined>(undefined), connectionController = useRef<AbortController | undefined>(undefined);
  const details = useRef<HTMLDetailsElement>(null), resultsHeading = useRef<HTMLHeadingElement>(null);
  const initial = useRef({ project, store });
  useEffect(() => {
    // A persisted in-flight record is not proof that its upstream request completed.
    for (const r of initial.current.project.generationData?.records ?? []) if (r.status === 'generating') {
      const latest = initial.current.store.getSnapshot().library.projects.find(p=>p.id===initial.current.project.id)?.generationData?.records.find(x=>x.id===r.id);
      if (latest?.status === 'generating') initial.current.store.recordGeneration(initial.current.project.id, { ...latest, status: 'interrupted', finishedAt: new Date().toISOString(), message: 'The previous session ended before a result was saved. It may have been billed; inspect server usage.' });
    }
    return () => { controller.current?.abort(); connectionController.current?.abort(); };
  }, []);
  useEffect(() => { if (focusOnMount) { if (details.current) details.current.open=true; resultsHeading.current?.focus(); } },[focusOnMount]);
  useEffect(() => { if (focusRequest) resultsHeading.current?.focus(); }, [focusRequest]);
  const record = records.find(r=>r.id===visible);
  const proposals = record?.status === 'success' ? record.directions : visible === 'legacy' ? project.generationData?.originalDirections ?? project.directions : [];
  const selection = proposals.find(d=>d.id===selected);
  const canApply = selection && elements.some(k=>!project.session.current.locks[k] && JSON.stringify(project.session.current.decisions[k])!==JSON.stringify(selection.decisions[k]));
  const isStarting = JSON.stringify(proposals) === JSON.stringify(startingSources);
  const busy = phase === 'generating' || refinementBusy;
  useEffect(()=>{if(refinementFocus && details.current)details.current.open=true;},[refinementFocus]);
  const complete = !!project.session.current.project.idea.trim() && project.session.current.project.answers.every(a=>a.trim()) && !hasDraftEdits(project);
  const policy = status?.models?.find(m=>m.id===model), limits = policy ?? modelLimits(model);
  const maximum = policy?.maxEstimatedUsd ?? estimateUsd(model, limits.maxInput, limits.maxOutput);
  const budgetExceeded = status && (status.usage.requests >= status.usage.maxRequests || maximum > (status.usage.remainingUsd ?? status.usage.limitUsd - status.usage.estimatedUsd));
  async function connect() {
    connectionController.current?.abort(); connectionController.current = new AbortController(); setChecking(true);
    try { const s = await getServerStatus(AbortSignal.any([connectionController.current.signal, AbortSignal.timeout(5000)])); setStatus(s); setConnection(s.reason); }
    catch { setStatus(undefined); setPhase('api-unavailable'); setConnection('Local AI server unavailable. Start the local backend, then check again.'); }
    finally { setChecking(false); }
  }
  async function generate() {
    if (running.current || refinementBusy || !complete || (mode === 'live' && (!status?.ready || budgetExceeded))) return;
    running.current = true; controller.current = new AbortController(); setPhase('generating'); setNotice('');
    const pending: GenerationRecord = { id: crypto.randomUUID(), projectId: project.id, projectName: project.session.current.project.name, brief: structuredClone(project.session.current.project), model, mode, startedAt: new Date().toISOString(), finishedAt: null, status: 'generating', directions: [], usage: null, message: '' };
    const snapshot = structuredClone(project);
    try {
      store.recordGeneration(project.id, pending); await store.settled();
      const state = store.getSnapshot(); if (mode === 'live' && (state.dirty || state.blocked || state.error)) throw new AIError('storage', 'Save or export your project and resolve storage before Live generation.');
      const provider = mode === 'live' ? liveDirectionService(status!, pending.id, model) : mockDirectionService(snapshot.generationData?.originalDirections ?? startingSources);
      const response = await provider.propose(pending.brief, controller.current.signal);
      if (controller.current.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      const success: GenerationRecord = { ...pending, status: 'success', finishedAt: new Date().toISOString(), directions: toSources(response), usage: response.usage ?? null, message: 'Three proposals saved independently. Your working direction is unchanged.' };
      store.recordGeneration(project.id, success); setVisible(success.id); setSelected(''); setPhase('success'); setNotice(success.message);
      if (details.current) details.current.open = true; setFocusRequest(n=>n+1);
    } catch (e) {
      const cancelled = controller.current.signal.aborted;
      const code = e instanceof AIError ? e.code : '';
      const outcome: GenerationStatus = cancelled ? 'cancelled' : code === 'budget' ? 'budget-exceeded' : ['configuration','unavailable','authentication','provider_rate_limit'].includes(code) ? 'api-unavailable' : 'failed';
      const message = cancelled ? 'Cancelled. A Live request may still be billed. Your working direction is unchanged.' : e instanceof Error ? e.message : 'Generation failed. Your working direction is unchanged.';
      const failed = { ...pending, status: outcome, finishedAt: new Date().toISOString(), message };
      try { store.recordGeneration(project.id, failed); } catch { /* Existing data remains available through project export. */ }
      setPhase(outcome); setNotice(message);
    } finally { running.current = false; if (mode === 'live') void connect(); }
  }
  const showSaved = records.length > 0 || !!project.refinementData?.records.length || !isStarting;
  return <section className="direction-generation" aria-label="Three-direction generation">
    <details ref={details} open={showSaved || undefined}><summary>Generate three creative directions <span>{mode === 'live' ? 'Live — Claude' : 'Mock — simulated AI'} · {records.filter(r=>r.status==='success').length} saved {records.filter(r=>r.status==='success').length===1?'set':'sets'}</span></summary>
      <p>Proposals are saved here automatically. Compare first, then explicitly apply a choice. Your working direction stays unchanged until you apply it.</p>
      <div className="actions"><label>Direction generation mode<Select value={mode} onChange={e=>{setMode(e.target.value as 'mock'|'live');setPhase('ready');setNotice('');}} disabled={busy}><option value="mock">Mock — deterministic examples</option><option value="live" disabled={!localAiEnabled||!status?.ready}>Live — Claude (may incur costs)</option></Select></label><label>Claude model<Select value={model} onChange={e=>{setModel(e.target.value as ModelId);setPhase('ready');}} disabled={busy}>{Object.entries(MODELS).map(([id,m])=><option value={id} key={id}>{m.label}</option>)}</Select></label>{localAiEnabled&&<Button variant="secondary" disabled={busy || checking} onClick={()=>void connect()}>{checking ? 'Checking local server…' : 'Check local server'}</Button>}<Button disabled={busy || !complete || (mode==='live' && (!status?.ready || budgetExceeded))} onClick={()=>void generate()}>{phase==='generating' ? 'Generating three directions…' : 'Generate three directions'}</Button>{phase==='generating' && <Button variant="secondary" onClick={()=>controller.current?.abort()}>Cancel generation</Button>}</div>
      {localAiEnabled?<p>{MODELS[model].description} Maximum estimate ${(Math.ceil(maximum*1e6)/1e6).toFixed(6)} USD · input {limits.maxInput.toLocaleString('en')} / output {limits.maxOutput.toLocaleString('en')} tokens. {policy ? 'Server-enforced limits.' : 'Default estimate; check the server for current limits.'}</p>:<p>Public Mock demo · $0.00 · deterministic examples. Model choices label simulated proposals; no model or API is contacted.</p>}
      {localAiEnabled&&<p>{connection}</p>}{!complete && <p>Save a complete brief and all three discovery answers before generating or applying proposals.</p>}
      <p>Mock makes no model call. Selective refinement below saves a separate proposal before any creative change.</p>
      <p className="generation-phase" role="status" aria-live="polite">{mode==='live' && budgetExceeded && phase==='ready' ? 'Budget exceeded — the request limit or remaining budget blocks this model.' : stateLabels[phase]}{notice && ` · ${notice}`}</p>
      {busy && <p>No creative changes are being applied. Cancellation may not prevent provider billing.</p>}
      {localAiEnabled?<section className="generation-usage" aria-label="Server usage"><h3>Usage &amp; budget</h3>{budgetExceeded && <p>Further Live generation is blocked by the existing request limit or remaining budget.</p>}{status ? <><dl><div><dt>Live requests</dt><dd>{status.usage.requests}/{status.usage.maxRequests}</dd></div><div><dt>Input / output tokens</dt><dd>{status.usage.inputTokens ?? 'Unknown'} / {status.usage.outputTokens ?? 'Unknown'}</dd></div><div><dt>Estimated spending</dt><dd>${status.usage.estimatedUsd.toFixed(6)} USD</dd></div><div><dt>Remaining application budget</dt><dd>${Math.max(0,status.usage.remainingUsd ?? status.usage.limitUsd-status.usage.estimatedUsd).toFixed(6)} of ${status.usage.limitUsd.toFixed(2)} USD</dd></div></dl><p>Server-wide ledger across restarts. Remaining budget includes pending or uncertain reservations; request limits can block generation even with money remaining. Estimates differ from provider billing. Mock requests do not spend this budget.</p></> : <p>Usage not checked. “Check local server” reads local usage without calling Claude.</p>}</section>:<p>Mock operations have no API cost. Usage shown on saved Live results is historical, not a new request.</p>}
      <RefinementPanel project={project} store={store} mode={mode} model={model} status={status} maximum={maximum} blocked={!status?.ready || !!budgetExceeded} generationBusy={phase==='generating'} onBusy={setRefinementBusy} refreshUsage={()=>void connect()} focus={refinementFocus}/>
      <div className="generation-results-heading"><div><p className="eyebrow">PROPOSALS — SEPARATE FROM YOUR WORKING DIRECTION</p><h2 ref={resultsHeading} tabIndex={-1}>Generated directions</h2></div><label>Saved generation<Select value={visible} onChange={e=>{setVisible(e.target.value);setSelected('');}}><option value="legacy">{isStarting ? 'Starting simulated examples' : 'Original saved direction set'}</option>{records.toReversed().map(r=><option key={r.id} value={r.id}>{r.mode==='live'?'Live':'Mock'} · {MODELS[r.model].label} · {new Date(r.startedAt).toLocaleString('en-AU')} · {r.status}</option>)}</Select></label></div>
      <p>Current working direction: {Array.from(new Set(elements.map(k=>project.session.current.decisions[k].source))).join(' + ')}. {elements.filter(k=>project.session.current.locks[k]).length}/5 elements locked.</p>
      {record ? <p className="generation-provenance">{record.mode==='live' ? record.status==='success' ? 'Live AI response' : 'Live attempt — no valid response saved' : 'Simulated response — no model was called'} · {MODELS[record.model].label} · project {record.projectName} · <time dateTime={record.startedAt}>{new Date(record.startedAt).toLocaleString('en-AU')}</time> · {record.status}{record.usage && ` · ${record.usage.inputTokens} input / ${record.usage.outputTokens} output tokens · estimated $${record.usage.estimatedUsd.toFixed(6)} USD`}</p> : <p>{isStarting ? 'Starting examples are simulated, not a new AI response.' : 'Legacy saved directions: generation metadata was not recorded. Their names and values are preserved; Live provenance cannot be inferred from names.'}</p>}
      {!!record && record.status!=='success' && <p>{record.status==='generating' ? 'Generation was in flight. No proposals have been saved for this attempt yet.' : record.message}</p>}
      <div className="generated-direction-grid">{proposals.map(d=><DirectionCard key={d.id} source={d} selected={selected===d.id} choose={()=>setSelected(d.id)}/>)}</div>
      {selection && <section className="proposal-comparison" aria-label="Current and selected proposal comparison"><h3>Current working direction → {selection.name}</h3><p>Locked values stay exact, including their source. Changed unlocked values lose approval and need a fresh human review.</p><div className="proposal-comparison-head" aria-hidden="true"><span>Element</span><span>Current working direction</span><span>Selected proposal</span></div>{elements.map(k=><div className="proposal-comparison-row" key={k}><strong>{labels[k]}{project.session.current.locks[k] ? ' · Locked — preserved' : ''}</strong><p>{valueText(project.session.current.decisions[k])}</p><p>{valueText(selection.decisions[k])}</p></div>)}{record?.status==='success' ? <Dialog triggerLabel="Apply selected proposal" title="Apply this proposal to your working direction?" description="Only unlocked elements will change. New or changed choices require fresh approval. Your previous direction remains in creative history.">{close=><div className="bf refined application-dialog"><p>{selection.name}</p>{!canApply && <p>No unlocked differences to apply. Your working direction stays unchanged.</p>}<div className="actions"><Button disabled={busy || hasDraftEdits(project) || !canApply} onClick={()=>{try {store.applyGeneratedProposal(project.id,record.id,selection.id);close();}catch{setNotice('Save or discard pending edits before applying a proposal.');close();}}}>Apply unlocked elements</Button><Button variant="secondary" onClick={close}>Keep current direction</Button></div></div>}</Dialog> : <p>This legacy set remains available in the existing Remix workspace. New generation records support direct application here.</p>}</section>}
      {record?.status==='success' && <><Button variant="secondary" disabled={busy} onClick={()=>{store.saveDirectionDraft(project,record.directions);}}>Keep directions as a new project draft</Button><p>Optional: make an independent notebook copy. This set is already saved in this project’s generation history.</p></>}
      <details className="generation-log"><summary>Generation history · {records.length} {records.length===1?'attempt':'attempts'}</summary><ol>{records.toReversed().map(r=><li key={r.id}><Button variant="secondary" onClick={()=>{setVisible(r.id);setSelected('');}}>{r.mode==='live'?'Live':'Mock'} · {MODELS[r.model].label} · {stateLabels[r.status]}</Button><time dateTime={r.startedAt}>{new Date(r.startedAt).toLocaleString('en-AU')}</time><p>{r.message}</p>{project.generationData?.applications.filter(a=>a.generationId===r.id).map((a,i)=><p key={i}>Applied {r.directions.find(d=>d.id===a.directionId)?.name} at v{a.revisionId} · {new Date(a.at).toLocaleString('en-AU')}</p>)}</li>)}</ol></details>
    </details>
  </section>;
}
