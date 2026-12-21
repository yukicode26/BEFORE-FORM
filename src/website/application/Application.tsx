import {openRecordedReview} from '../ai/recordedReview';
import { DeveloperHandoff } from '../handoff/DeveloperHandoff';
import type { RefinementFocus } from '../ai/RefinementPanel';
import { applicationUrl, readApplicationRoute } from './navigation';
import { sources, labels } from '../fieldnotes-refined/domain';
import { DirectionGeneration } from '../ai/DirectionGeneration';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Button, Dialog, Input, Select } from '../../components';
import { FieldnotesRefined, type WorkspaceEditor } from '../fieldnotes-refined/FieldnotesRefined';
import type { Session } from '../fieldnotes-refined/domain';
import { createMockProvider } from '../fieldnotes-refined/mockProvider';
import { projectStatus, type SavedProject } from './model';
import { remixComparison, remixSources } from './remixSources';
import { ProjectStore } from './store';
import { LocalStorageAdapter, STORAGE_KEY } from './storage';
import { MAX_BACKUP_BYTES } from './schema';
import { trackMockUsage } from './provider';
import './application.css';

function download(text: string, filename: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
function ProjectRow({ project, store, report, navigate }: { project: SavedProject; store: ProjectStore; navigate: (id: string | null, compare?: boolean) => void; report: (message: string) => void }) {
  const [name, setName] = useState(project.session.current.project.name);
  const [renameError, setRenameError] = useState('');
  const fieldId = useId();
  const savedDirections = project.generationData?.records.findLast(r=>r.status==='success')?.directions ?? (JSON.stringify(project.directions) !== JSON.stringify(sources) ? project.directions : []);
  return <article className="saved-project" aria-label={project.session.current.project.name}>
    <div><h2><Button variant="secondary" className="project-open" onClick={() => navigate(project.id)}>{project.session.current.project.name}</Button></h2><p className="project-id">{project.generationData?.records.filter(r=>r.status==='success').length ?? 0} saved proposal sets · Project {project.id.slice(0, 8)} · {project.session.history.length} versions</p>{savedDirections.length>0 && <p className="project-proposal-names">{savedDirections.map(d=>d.name).join(' · ')}</p>}</div>
    <span className="project-state">{projectStatus(project)}</span>
    <div className="project-modified"><span>Last modified</span><time dateTime={project.updatedAt}>{new Date(project.updatedAt).toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time></div>
    <div className="project-actions">
      {savedDirections.length > 0 && <Button variant="secondary" size="small" onClick={()=>navigate(project.id,true)}>Compare saved directions</Button>}
      <Dialog onOpenChange={open => { if (open) { setName(project.session.current.project.name); setRenameError(''); } }} triggerLabel="Rename" title="Rename project" description="The current project name will change. Historical versions keep their original names.">
        {close => <form className="bf refined application-dialog" onSubmit={e => { e.preventDefault(); try { store.rename(project.id, name); report('Project renamed.'); close(); } catch (e) { setRenameError((e as Error).message); } }}><label htmlFor={fieldId}>Project name</label><Input id={fieldId} value={name} error={!!renameError} aria-describedby={renameError ? `${fieldId}-error` : undefined} onChange={e => { setName(e.target.value); setRenameError(''); }} required maxLength={120} />{renameError && <p id={`${fieldId}-error`} role="alert">{renameError}</p>}<div className="actions"><Button type="submit">Save name</Button><Button variant="secondary" onClick={close}>Cancel</Button></div></form>}
      </Dialog>
      <Button variant="secondary" size="small" onClick={() => { store.duplicate(project.id); report('Independent project copy created.'); }}>Duplicate</Button>
      <Button variant="secondary" size="small" onClick={() => { download(store.export(project.id), 'before-form-project.json'); report('Complete project backup downloaded.'); }}>Export JSON</Button>
      <Dialog triggerLabel="Delete" title="Delete project?" description={`Delete “${project.session.current.project.name}” and its local history? You can export a backup before deleting. Other projects will stay as they are.`}>
        {close => <div className="bf refined application-dialog"><div className="actions"><Button onClick={() => { store.delete(project.id); report('Project deleted.'); close(); }}>Delete project</Button><Button variant="secondary" onClick={close}>Cancel</Button></div></div>}
      </Dialog>
    </div>
  </article>;
}
export function Application({ store: supplied }: { store?: ProjectStore } = {}) {
  const [store] = useState(() => supplied ?? new ProjectStore(new LocalStorageAdapter()));
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [refinementFocus,setRefinementFocus]=useState<RefinementFocus>(null);
  const [importing, setImporting] = useState(false);
  useEffect(() => { void store.load(); }, [store]);
  useEffect(() => {
    const changed = (event: StorageEvent) => { if (event.key === STORAGE_KEY || event.key === null) store.externalChange(); };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [store]);
  const routeHandled = useRef(false);
  const [proposalTarget, setProposalTarget] = useState<{id:string; serial:number} | null>(null);
  const navigate = useCallback((id: string | null, compare = false) => {
    store.open(id);
    setProposalTarget(previous=>compare && id ? {id,serial:(previous?.serial??0)+1} : null);
    const q = new URLSearchParams(window.location.search);
    if (q.get('concept')==='fieldnotes-app' || q.get('review')==='stage4b' || (!supplied && window.location.pathname==='/')) window.history.replaceState(null,'',applicationUrl(id,compare));
  },[store,supplied]);
  const openReview = useCallback(() => {
    if (!import.meta.env.DEV) { setNotice('Open a saved project below to review its directions.'); return false; }
    try { const id=openRecordedReview(store); navigate(id,true); setNotice('Opened the saved real Claude response from Stage 4B. No new API request. Your existing projects are unchanged.'); return true; }
    catch (e) { setNotice(e instanceof Error ? e.message : 'The saved review could not be opened.'); return false; }
  }, [store,navigate]);
  useEffect(() => {
    let cancelled=false;
    // Restore navigation after the external project store finishes loading; StrictMode cleanup cancels stale work.
    queueMicrotask(()=>{
      if (cancelled || state.loading || state.blocked || state.error || routeHandled.current) return;
      const route=readApplicationRoute(window.location.search);
      if (route.review && import.meta.env.DEV) { routeHandled.current=openReview(); return; }
      routeHandled.current=true;
      if (route.projects) navigate(null);
      else if (route.projectId) {
        if (store.getSnapshot().library.projects.some(p=>p.id===route.projectId)) navigate(route.projectId,route.proposals);
        else { navigate(null);setNotice(`That project is not saved at ${window.location.origin}. Existing projects are unchanged. Choose a project below.`); }
      }
    });
    return()=>{cancelled=true;};
  },[state.loading,state.blocked,state.error,openReview,navigate,store]);
  const active = state.library.projects.find(p => p.id === state.library.activeProjectId);
  const id = active?.id;
  const update = useCallback((session: Session, editor: WorkspaceEditor) => { if (id) store.updateCreative(id, session, editor); }, [id, store]);
  const handoff = useCallback((text: string) => { if (id) store.recordHandoff(id, text); }, [id, store]);
  const createProvider = useCallback((fail: boolean) => trackMockUsage(createMockProvider(fail, active?.directions), event => { if (id) store.recordUsage(id, event); }), [id, store, active?.directions]);
  const saveText = state.saving ? 'Saving…' : state.dirty || state.blocked || state.error ? 'Not saved on this device' : 'Saved on this device';
  async function importFile(file: File | undefined) {
    if (!file) return;
    setImporting(true);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Choose a project backup smaller than 5 MB.');
      navigate(store.import(await file.text()),true);
      setNotice('Backup restored as a new project. Existing projects were not overwritten.');
    } catch (e) { setNotice(`Import failed. ${(e as Error).message}`); }
    finally { setImporting(false); }
  }
  const storageNotice = state.error && <div className="storage-notice" role="alert"><p>{state.error}</p><div className="actions">
    {!state.blocked && <Button variant="secondary" onClick={() => void store.retry()}>Retry saving</Button>}
    {state.blocked && <Dialog triggerLabel="Keep a recovery copy and enable saving" title="Preserve stored data and enable saving?" description="The original stored bytes will be copied to a new recovery key before this in-memory library is saved. If either step fails, the original is not overwritten.">{close => <div className="bf refined application-dialog"><div className="actions"><Button onClick={() => { void store.recover(); close(); }}>Keep recovery copy and save</Button><Button variant="secondary" onClick={close}>Cancel</Button></div></div>}</Dialog>}
    <Button variant="secondary" disabled={!store.hasStoredBytes()} onClick={() => { download(store.rawRecovery(), 'before-form-storage-recovery.txt', 'text/plain'); setNotice('Original stored bytes downloaded for recovery.'); }}>Download original stored data</Button>
    <Dialog triggerLabel="Reload saved library" title="Reload saved projects?" description="Unsaved in-memory work will be replaced by the saved library. Export any projects you want to keep before continuing.">{close => <div className="bf refined application-dialog"><div className="actions"><Button onClick={() => { void store.reload(); close(); }}>Reload saved projects</Button><Button variant="secondary" onClick={close}>Cancel</Button></div></div>}</Dialog>
  </div></div>;
  const bar = <nav className="application-bar" aria-label="Project management"><div className="actions"><Button variant="secondary" onClick={() => navigate(null)}>Projects</Button>{active && <><label className="project-switch-label">Saved projects<Select aria-label="Switch saved project" value={active.id} onChange={e => navigate(e.target.value)}>{state.library.projects.map(p => <option key={p.id} value={p.id}>{p.session.current.project.name}</option>)}</Select></label><Button variant="secondary" onClick={() => { download(store.export(active.id), 'before-form-project.json'); setNotice('Complete project backup downloaded.'); }}>Export project JSON</Button></>}</div><span className="save-state" role="status">{saveText}</span></nav>;
  return <div className="bf refined application" data-theme="light">
    {import.meta.env.DEV&&<aside className="application-notice" aria-label="Development review"><strong>Development preview · Fieldnotes</strong><p>Review your decisions in Studio, then open 06 Handoff for the creative brief, tokens, implementation guide and coding-agent prompts. Saved Claude directions remain available below.</p><Button variant="secondary" disabled={state.loading || state.blocked} onClick={openReview}>Open saved Claude directions</Button></aside>}
    {storageNotice}
    {state.recoveryKey && <p className="application-notice">Original data retained under recovery key: {state.recoveryKey}</p>}
    {notice && <p className="application-notice" role="status">{notice}</p>}
    {state.loading ? <main className="project-library"><h1>Opening your notebook…</h1><p role="status">Your saved projects will appear here. Saved data stays on this browser.</p></main> : active ? <FieldnotesRefined prototypeNavigation={false} key={`${active.id}:${active.generationData?.applications.filter(a=>!a.elements).length ?? 0}:${active.refinementData?.records.filter(r=>r.disposition==='accepted').length??0}`} initialState={{...active,editor:remixComparison(active),directions:remixSources(active)}} revisionLabels={Object.fromEntries((active.refinementData?.records ?? []).filter(r=>r.disposition==='accepted' && r.appliedRevision!==null).map(r=>[r.appliedRevision!,`Accepted AI refinement · ${r.accepted.map(k=>labels[k]).join(', ')}`]))} onChange={update} handoffContent={(session,unsaved,reviewControl)=><DeveloperHandoff project={{...active,session}} store={store} unsaved={unsaved} storageReady={!state.dirty&&!state.saving&&!state.blocked&&!state.error} reviewControl={reviewControl}/>} onHandoff={handoff} createProvider={createProvider} headerContent={<>{bar}<DirectionGeneration key={`${active.id}:${proposalTarget?.serial??0}`} project={active} store={store} focusOnMount={proposalTarget?.id===active.id} refinementFocus={refinementFocus} /></>} onRequestRefinement={purpose=>setRefinementFocus(v=>({purpose,serial:(v?.serial??0)+1}))} homeHref={applicationUrl(null)} workspaceLabel={import.meta.env.PROD?"MOCK · PUBLIC DEMO":"CREATIVE WORKSPACE"} metadataLabel="LOCAL AUTOSAVE · GENERATION HISTORY ABOVE" footerText="Creative workspace · Saved locally on this browser" /> : <>
      {bar}
      <header className="workspace-header"><a href="/?concept=fieldnotes-app" className="wordmark">BEFORE FORM<span>Fieldnotes / Your project library</span></a><div className="header-actions"><span className="demo-label">LOCAL STORAGE · MOCK AI</span><span>Every design begins somewhere.</span></div></header>
      <main className="project-library"><p className="project-origin">Saved in this browser at {window.location.origin}. Other browser addresses have separate libraries.</p><div className="page-heading"><div><p className="eyebrow">YOUR CREATIVE NOTEBOOKS</p><h1>A place for every beginning.</h1><p>Create a project, return to an idea, or restore a backup. Each notebook keeps its own decisions.</p><p>Mock Mode is a complete simulated demo. Projects stay on this browser; export JSON to keep a separate backup.</p></div></div>
        <div className="library-tools"><form onSubmit={e => { e.preventDefault(); try { navigate(store.create(name)); setName(''); setNotice('Project created. Changes save automatically on this browser.'); } catch (e) { setNotice((e as Error).message); } }}><label htmlFor="new-project-name">New project name</label><div className="actions"><Input id="new-project-name" value={name} onChange={e => setName(e.target.value)} required maxLength={120} placeholder="A new beginning" /><Button type="submit">Create project</Button></div></form><div><label htmlFor="import-project">Restore project JSON</label><Input id="import-project" type="file" accept=".json,application/json" disabled={importing} onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void importFile(file); }} /><p>Imports create a new project. Existing projects are never replaced.</p></div></div>
        {!state.library.projects.length ? <section className="empty-state"><h2>Your next idea belongs here.</h2><p>Create your first notebook above, import a backup, or try the AFTER HOURS sample.</p><Button variant="secondary" onClick={() => { navigate(store.create('AFTER HOURS', true)); setNotice('Sample project created as an independent saved notebook.'); }}>Create AFTER HOURS sample</Button></section> : <section aria-label="Saved projects"><div className="library-list-heading"><h2>Your projects</h2><span>{state.library.projects.length} {state.library.projects.length === 1 ? 'notebook' : 'notebooks'}</span></div>{state.library.projects.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(p => <ProjectRow key={`${p.id}:${p.session.current.project.name}`} project={p} store={store} report={setNotice} navigate={navigate} />)}</section>}
        <footer className="workspace-footer"><span>Every design begins somewhere.</span><span>Local to this browser · Export JSON to keep a separate backup</span></footer>
      </main>
    </>}
  </div>;
}
