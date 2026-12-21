import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button, Checkbox, Input, Select, Textarea } from '../../components';
import { questions } from '../before-form/data';
import {
  approve, createSession, elements, labels, previewRemix, regenerate, remix, restore, saveNote, setLock, sources,
  updateProject, valueText, type Decisions, type Element, type Project, type Session, type Source, type CreativeProvider,
} from './domain';
import { createMockProvider } from './mockProvider';
import { createHandoff } from './handoff';
import '../before-form/before-form.css';
import './fieldnotes-refined.css';

export type WorkspaceEditor = { project: Project; note: string; selections: Record<Element, string>; left: string; right: string };
type WorkspaceProps = {
  prototypeNavigation?: boolean;
  initialState?: { session: Session; editor: WorkspaceEditor; directions: Source[] };
  onChange?: (session: Session, editor: WorkspaceEditor) => void;
  onRequestRefinement?: (purpose: 'refine'|'remix') => void;
  revisionLabels?: Readonly<Record<number, string>>;
  handoffContent?: (session:Session,unsaved:boolean,reviewControl:ReactNode)=>ReactNode;
  onHandoff?: (text: string) => void;
  createProvider?: (fail: boolean) => CreativeProvider;
  headerContent?: ReactNode; footerText?: string; workspaceLabel?: string; metadataLabel?: string; homeHref?: string;
};

const pages = ['Brief', 'Discover', 'Studio', 'Remix', 'History', 'Handoff'];
function selectionsFor(decisions: Decisions, availableSources = sources): Record<Element, string> {
  return Object.fromEntries(elements.map(k => [k, availableSources.find(s => s.name === decisions[k].source && valueText(s.decisions[k]) === valueText(decisions[k]))?.id ?? availableSources[0].id])) as Record<Element, string>;
}
export function CreativeBoard({ decisions, title = 'Working draft', projectName }: { decisions: Decisions; title?: string; projectName?: string }) {
  const p = decisions.palette.value;
  const art = sources.findIndex(s => s.name === decisions.artDirection.source);
  const layout = sources.findIndex(s => s.name === decisions.layout.source);
  const style = { '--board-ink': p[0], '--board-surface': p[1], '--board-accent': p[2], '--board-paper': p[3] } as CSSProperties;
  return <figure className={`creative-board art-${art} layout-${layout}`} style={style}>
    <figcaption>{title}<span>Illustrative composition · mixed choices</span></figcaption>
    <div className="board-poster" aria-label={projectName ? "Illustrative abstract artwork" : "Original abstract botanical artwork"}>
      <strong style={{ fontFamily: decisions.typography.value.display }}>{projectName ?? <>AFTER<br />HOURS</>}</strong>
      <div className="board-leaves" aria-hidden="true"><i /><i /><i /></div>
      <small style={projectName ? { background: 'var(--board-surface)', width: 'fit-content' } : undefined}>{projectName ? "TYPE AND COLOUR STUDY" : "PLANTS. PEOPLE. A LITTLE ROOM TO GROW."}</small>
    </div>
    <div className="board-type" style={{ fontFamily: decisions.typography.value.body, ...(projectName ? { background: 'var(--board-surface)' } : {}) }}><span>TYPOGRAPHY STUDY</span><p style={{ fontFamily: decisions.typography.value.display }}>{projectName ?? <>Good things<br />take root.</>}</p><small>{projectName ? "Illustrative composition; refer to the decisions below." : "Stay a little longer. Find a plant for your place."}</small></div>
    <div className="board-swatches">{p.map((color, i) => <div key={`${color}-${i}`}><i style={{ background: color }} /><code>{color}</code></div>)}</div>
    <div className="layout-study"><span>LAYOUT STUDY · {decisions.layout.source}</span><div aria-hidden="true"><i /><i /><i /><i /></div></div>
  </figure>;
}
function DecisionValue({ element, decisions }: { element: Element; decisions: Decisions }) {
  if (element === 'palette') return <div className="element-palette">{decisions.palette.value.map((c, i) => <span key={`${c}-${i}`}><i style={{ background: c }} /><code>{c}</code></span>)}</div>;
  if (element === 'typography') return <p className="element-type" style={{ fontFamily: decisions.typography.value.display }}>Aa <span>{valueText(decisions.typography)}</span></p>;
  return <p>{valueText(decisions[element])}</p>;
}
export function FieldnotesRefined({ initialState, onChange, onHandoff, createProvider, headerContent, footerText, workspaceLabel, metadataLabel, homeHref, onRequestRefinement, revisionLabels, handoffContent, prototypeNavigation = true }: WorkspaceProps = {}) {
  const availableSources = initialState?.directions ?? sources;
  const latestSaved = availableSources.find(s => s.id.startsWith('saved:'))?.id.split(':')[1];
  const sourceLabel = (source: Source) => latestSaved === undefined ? source.name
    : !source.id.startsWith('saved:') ? `${source.name} · earlier library`
    : source.id.split(':')[1] !== latestSaved ? `${source.name} · generation ${Number(source.id.split(':')[1]) + 1}` : source.name;
  const [session, setSession] = useState(() => structuredClone(initialState?.session ?? createSession()));
  const [page, setPage] = useState(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    const index = pages.findIndex(p => p.toLowerCase() === view);
    return index < 0 ? 2 : index;
  });
  const [selection, setSelection] = useState(() => initialState?.editor.selections ?? selectionsFor(session.current.decisions, availableSources));
  const [left, setLeft] = useState(initialState?.editor.left ?? '0');
  const [right, setRight] = useState(initialState?.editor.right ?? '1');
  const [project, setProject] = useState<Project>(() => structuredClone(initialState?.editor.project ?? session.current.project));
  const [note, setNote] = useState(initialState?.editor.note ?? '');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);
  const [inspecting, setInspecting] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const inspector = useRef<HTMLElement>(null);
  const controller = useRef<AbortController | null>(null);
  const running = useRef(false);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => { onChange?.(session, { project, note, selections: selection, left, right }); }, [onChange, session, project, note, selection, left, right]);
  const current = session.current;
  const approved = elements.filter(k => current.approvals[k]).length;
  const locked = elements.filter(k => current.locks[k]).length;
  const handoff = createHandoff(session);
  const latest = session.history.at(-1)!;
  const unsaved = note !== current.note || JSON.stringify(project) !== JSON.stringify(current.project);
  const contextReady = !!session.current.project.idea.trim() && session.current.project.answers.every(a => a.trim());
  const ready = handoff.ready && !unsaved && contextReady;
  function go(index: number) {
    setPage(index);
    setStatus('');
    requestAnimationFrame(() => heading.current?.focus());
  }
  function accept(next: Session, message: string) {
    if (running.current) return;
    setSession(next);
    setStatus(next === session ? 'No decisions changed. Locked values are preserved.' : message);
  }
  async function explore() {
    if (running.current || locked === elements.length || unsaved || !contextReady) return;
    running.current = true;
    setBusy(true);
    setStatus('Exploring unlocked elements. Your locked choices will stay exactly as they are.');
    const abort = new AbortController();
    controller.current = abort;
    try {
      const next = await regenerate(session, (createProvider?.(fail) ?? createMockProvider(fail, availableSources)), abort.signal);
      if (!abort.signal.aborted) {
        setSession(next);
        setSelection(selectionsFor(next.current.decisions, availableSources));
        setStatus('New draft ready. Locked values were preserved; changed values need approval.');
      }
    } catch (error) {
      if (!abort.signal.aborted) setStatus(error instanceof Error ? error.message : 'Generation failed. Your draft is unchanged.');
    } finally {
      running.current = false;
      if (!abort.signal.aborted) setBusy(false);
    }
  }
  function applyRemix() {
    const next = remix(session, selection, availableSources);
    accept(next, 'Remix saved as a new draft. Your original directions are unchanged.');
  }
  function saveProject() {
    try { accept(updateProject(session, project), 'Brief saved. Review decisions against the new context.'); }
    catch (error) { setStatus((error as Error).message); }
  }
  function restoreVersion(id: number) {
    const next = restore(session, id);
    accept(next, `Version ${id} restored as v${next.history.length}. Review restored choices before approving.`);
    setProject(structuredClone(next.current.project));
    setNote(next.current.note);
    setSelection(selectionsFor(next.current.decisions, availableSources));
    setInspecting(null);
  }
  async function copyBrief() {
    if (!ready) return;
    try { await navigator.clipboard.writeText(handoff.text); onHandoff?.(handoff.text); setStatus(`Approved handoff v${latest.id} copied.`); }
    catch { setStatus('Clipboard unavailable. Select the preview and copy manually, or download the handoff.'); }
  }
  function download() {
    if (!ready) return;
    const url = URL.createObjectURL(new Blob([handoff.text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url; link.download = `${initialState ? 'creative-brief' : 'after-hours-approved'}-v${latest.id}.txt`; link.click();
    URL.revokeObjectURL(url);
    onHandoff?.(handoff.text);
    setStatus(`Approved handoff v${latest.id} downloaded.`);
  }
  const inspected = session.history.find(r => r.id === inspecting);
  return <div className="bf workspace fieldnotes refined">
    <a className="skip-link" href="#refined-main">Skip to workspace</a>
    {headerContent}
    <header className="workspace-header">
      <a href={homeHref ?? '/?concept=fieldnotes-refined'} className="wordmark">BEFORE FORM<span>Fieldnotes / A little closer to your idea</span></a>
      <div className="header-actions"><span className="demo-label">{workspaceLabel ?? (initialState ? 'STAGE 03 · MOCK AI' : 'STAGE 02 · SIMULATED AI')}</span>{prototypeNavigation&&<><a href="/?concept=fieldnotes">Original Fieldnotes ↗</a><a href="/?concept=comparison">All Stage 1 concepts ↗</a></>}</div>
    </header>
    <div className="workspace-layout">
      <nav className="workflow-nav" aria-label="Refined creative workflow">
        <p className="eyebrow">YOUR WORKING PROCESS</p>
        {pages.map((label, i) => <button key={label} aria-current={page === i ? 'step' : undefined} onClick={() => go(i)}><span>0{i + 1}</span>{label}<b aria-hidden="true">{page === i ? '↗' : '·'}</b></button>)}
        <div className="project-note"><span>PROJECT IN FOCUS</span><strong>{current.project.name}</strong><p>Keep the good.<br />Explore the rest.</p></div>
        {prototypeNavigation&&<a className="archive-link" href="/?concept=comparison">Stage 1 archive ↗</a>}
      </nav>
      <main id="refined-main" tabIndex={-1} className="workspace-main">
        <div className="page-heading"><div><p className="eyebrow">{current.project.name} / FIELDNOTES REFINED</p><h1 ref={heading} tabIndex={-1}>{['A thought worth following.', 'A little more context.', 'Keep what feels right.', 'A little of this. A little of that.', 'Every turn, kept.', 'Good decisions. Clearly handed over.'][page]}</h1><p>{['The idea beneath every decision. Changes here ask for a fresh creative review.', 'Three useful questions. No conversation to lose your place in.', 'Lock a decision. Explore the rest. Make something that feels like you.', 'Compare the originals, then borrow one element at a time. Nothing gets overwritten.', 'A notebook of choices, changes and approvals. Restore without erasing the journey.', 'A clear record of what you approved, and what the next builder needs to know.'][page]}</p></div><span className="stage-mark" aria-hidden="true">0{page + 1}</span></div>
        <div className="refined-meta"><span>v{latest.id} · {approved}/5 approved · {locked}/5 locked</span><span>{metadataLabel ?? (initialState ? 'MOCK AI · LOCAL AUTOSAVE · NO API' : 'SIMULATED AI · SESSION-ONLY · NO API')}</span></div>
        <p role="status" className={`status ${status ? 'has-status' : ''}`}>{status}</p>
        {unsaved && <aside className="unsaved-note" aria-label="Pending creative edits">{initialState ? 'Your draft edits are not part of the creative brief yet. Save project context or feedback before generating, approving or exporting.' : 'You have unsaved brief or feedback edits. Save them before regeneration, remix or approval. Handoff export is paused.'}</aside>}
        {(page === 0 || page === 1) && <div className="discovery-layout"><aside className="context-note"><p className="eyebrow">THE SEED</p><h2>{current.project.name}</h2><p>{current.project.idea}</p><p>All responses are local demo content. Saving a change creates a new version and clears current approvals.</p></aside><form className="form-sheet" onSubmit={e => { e.preventDefault(); saveProject(); }}>
          <fieldset disabled={busy} className="context-fields">
            {page === 0 ? <><label htmlFor="refined-name">Project name</label><Input id="refined-name" value={project.name} required onChange={e => setProject({ ...project, name: e.target.value })} /><label htmlFor="refined-idea">The starting idea</label><Textarea id="refined-idea" value={project.idea} required rows={5} onChange={e => setProject({ ...project, idea: e.target.value })} /></> : questions.map((q, i) => <div className="question" key={q.label}><label htmlFor={`refined-question-${i}`}><span>Question {i + 1} / 3</span>{q.label}</label><Textarea id={`refined-question-${i}`} rows={3} value={project.answers[i]} required onChange={e => setProject({ ...project, answers: project.answers.map((a, n) => n === i ? e.target.value : a) })} /></div>)}
            <Button type="submit">Save project context</Button>
            <Button variant="secondary" onClick={() => { setProject(structuredClone(current.project)); setStatus('Unsaved project edits discarded.'); }}>Discard context edits</Button>
          </fieldset><Button variant="secondary" onClick={() => go(page === 0 ? 1 : 2)}>{page === 0 ? 'Continue to discovery →' : 'Return to studio →'}</Button>
        </form></div>}
        {page === 2 && <>
          <div className="studio-toolbar"><div><strong>Your working draft</strong><p>Locks preserve the whole value and its source. Approval is a separate human decision.</p></div><Button loading={busy} disabled={locked === 5 || (!onRequestRefinement && (unsaved || !contextReady))} aria-describedby={!contextReady ? "regeneration-context-help" : undefined} onClick={()=>onRequestRefinement?onRequestRefinement('refine'):void explore()}>Regenerate unlocked</Button></div>
          {!contextReady && <p id="regeneration-context-help" className="unsaved-note">{onRequestRefinement ? "You can open refinement now. Before proposing changes, add and save your idea in Brief and all three answers in Discover. Mock does not require Live Mode or API credit." : "Add your idea and discovery answers before generating or approving decisions."}</p>}
          {locked === 5 && <p className="all-locked">All five elements are locked. Unlock an element to explore alternatives.</p>}
          <div className="refined-studio"><aside className="draft-preview" aria-label="Working composition"><CreativeBoard decisions={current.decisions} /><div className="preview-note"><p className="eyebrow">A WORKING COMPOSITION</p><p>Colour, type, art and layout choices are reflected above. Motion is specified in the decision sheet; it does not autoplay.</p><Button variant="secondary" onClick={() => { setSelection(selectionsFor(current.decisions, availableSources)); go(3); }}>Compare & remix →</Button></div></aside>
            <section className="decision-sheet" aria-label="Creative decision sheet">
              {elements.map((key, i) => <article className="decision-row" key={key} data-element={key}><div className="decision-row-heading"><h2><span>0{i + 1}</span>{labels[key]}</h2><span className={`decision-state ${current.approvals[key] ? 'approved' : ''}`}>{current.approvals[key] ? 'Approved' : 'Needs review'}</span></div><DecisionValue element={key} decisions={current.decisions} /><div className="decision-provenance">From {current.decisions[key].source}</div><div className="decision-actions"><Checkbox label={`Lock ${labels[key].toLowerCase()}`} checked={current.locks[key]} disabled={busy} onChange={e => accept(setLock(session, key, e.target.checked), `${labels[key]} ${e.target.checked ? 'locked' : 'unlocked'}.`)} /><Button variant="secondary" size="small" disabled={busy || current.approvals[key] || unsaved || !contextReady} onClick={() => accept(approve(session, key), `${labels[key]} approved for this draft.`)}>Approve {labels[key].toLowerCase()}</Button></div></article>)}
              <div className="decision-bottom"><Button disabled={busy || approved === 5 || unsaved || !contextReady} onClick={() => accept(approve(session), 'All five decisions approved. Handoff is ready for review.')}>Approve current draft</Button><p>Approves these five exact choices. Changes require a new review.</p></div>
            </section>
          </div>
          <div className="feedback-sheet"><div><h2>A note for the next turn.</h2><p>Feedback travels with the brief. Saving new instructions asks for a fresh approval.</p></div><div><label htmlFor="creative-feedback">Creative feedback</label><Textarea id="creative-feedback" disabled={busy} value={note} rows={3} onChange={e => setNote(e.target.value)} placeholder="What should the next builder pay attention to?" /><div className="actions"><Button variant="secondary" disabled={busy || note === current.note} onClick={() => accept(saveNote(session, note), 'Feedback saved. Review decisions against the new instructions.')}>Save feedback</Button><Button variant="secondary" disabled={busy || note === current.note} onClick={() => setNote(current.note)}>Discard feedback edits</Button></div></div></div>
          {import.meta.env.DEV&&<div className="demo-controls"><Checkbox label="Simulate provider error" checked={fail} disabled={busy} onChange={e => setFail(e.target.checked)} /><span>For trying the failure and retry state. Your draft stays safe.</span></div>}
        </>}
        {page === 3 && <>
          <div className="remix-intro"><p>Original directions are read-only. Compare two at a time, or switch to the third. Locked elements keep their current value even when you apply a remix.</p><div className="actions"><label>Left direction<Select aria-label="Left direction" value={left} onChange={e => setLeft(e.target.value)}>{availableSources.map(s => <option key={s.id} value={s.id}>{sourceLabel(s)}</option>)}</Select></label><label>Right direction<Select aria-label="Right direction" value={right} onChange={e => setRight(e.target.value)}>{availableSources.map(s => <option key={s.id} value={s.id}>{sourceLabel(s)}</option>)}</Select></label></div></div>
          <p className="comparison-hint">Scroll sideways to compare. All element choices are also listed below.</p>
          <div className="remix-scroll" role="region" aria-label="Side-by-side original directions" tabIndex={0}><div className="remix-comparison">{[left, right].map((id, column) => { const s = availableSources.find(s => s.id === id)!; return <section key={column} className="source-column"><p className="eyebrow">ORIGINAL · READ-ONLY</p><h2>{s.name}</h2><p>{s.rationale}</p><CreativeBoard decisions={s.decisions} title={s.name} projectName={initialState ? current.project.name : undefined} />{elements.map(key => <div className="source-element" key={key}><h3>{labels[key]}</h3><DecisionValue element={key} decisions={s.decisions} /><Button variant="secondary" disabled={busy || current.locks[key]} aria-pressed={selection[key] === id && !current.locks[key]} onClick={() => { setSelection({ ...selection, [key]: id }); setStatus(`${labels[key]} from ${s.name} added to your pending remix.`); }}>Borrow {labels[key].toLowerCase()} from {s.name}</Button></div>)}</section>; })}</div></div>
          <section className="remix-tray" aria-labelledby="remix-title"><div><p className="eyebrow">YOUR NEW DRAFT</p><h2 id="remix-title">Choose the pieces.</h2><p>Selections below are pending until you apply them. Compare with your working draft before saving a new version.</p><Button disabled={busy || unsaved} onClick={applyRemix}>Apply remix as new draft</Button></div><div className="remix-selections">{elements.map(key => <div key={key}><label htmlFor={`source-${key}`}>{labels[key]}{current.locks[key] ? ' · Locked' : ''}</label><Select id={`source-${key}`} value={current.locks[key] ? availableSources.find(s => s.name === current.decisions[key].source && valueText(s.decisions[key]) === valueText(current.decisions[key]))?.id ?? '__locked' : selection[key]} disabled={busy || current.locks[key]} onChange={e => setSelection({ ...selection, [key]: e.target.value })}>{current.locks[key] && !availableSources.some(s=>s.name===current.decisions[key].source) && <option value="__locked">Current: {current.decisions[key].source} (locked)</option>}{availableSources.map(s => <option key={s.id} value={s.id}>{sourceLabel(s)}</option>)}</Select><small>Current: {current.decisions[key].source}</small></div>)}</div></section>
          {onRequestRefinement && <Button variant="secondary" disabled={busy || unsaved || locked===5 || !contextReady} onClick={()=>onRequestRefinement('remix')}>Refine this remix with AI</Button>}
          <details className="remix-preview"><summary>Preview current and pending drafts</summary><div><CreativeBoard decisions={current.decisions} title="Current draft" /><CreativeBoard decisions={previewRemix(session, selection, availableSources)} title="Pending remix" /></div><p>This is a preview. Apply the remix to save a new version.</p></details><Button variant="secondary" onClick={() => go(2)}>Review working draft →</Button>
        </>}
        {page === 4 && <div className="history-layout"><section aria-label="Creative version history"><p className="history-explainer">Each change saves a snapshot. Restoring brings back its brief, feedback, choices and locks as a new draft. Approvals must be given again.</p><ol className="creative-history">{session.history.toReversed().map(r => <li key={r.id}><span className="version-number">v{r.id}</span><div><div className="history-line"><h2>{revisionLabels?.[r.id] ?? r.summary}</h2><span>{r.id === latest.id ? 'Current' : r.kind}</span></div><time dateTime={r.at}>{new Date(r.at).toLocaleString('en-AU', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</time><ul>{r.changes.map((change, i) => <li key={i}>{change}</li>)}</ul><div className="actions"><Button variant="secondary" size="small" onClick={() => { setInspecting(r.id); requestAnimationFrame(() => inspector.current?.focus()); }}>Inspect v{r.id}</Button><Button variant="secondary" size="small" disabled={busy || unsaved || r.id === latest.id} onClick={() => restoreVersion(r.id)}>Restore v{r.id}</Button></div></div></li>)}</ol></section><aside className="history-inspector" ref={inspector} tabIndex={-1} aria-label={inspected ? `Version ${inspected.id} snapshot` : 'Version snapshot inspector'}>{inspected ? <><p className="eyebrow">SNAPSHOT · v{inspected.id}</p><h2>{inspected.snapshot.project.name}</h2><p>{inspected.snapshot.project.idea}</p>{elements.map(key => <div key={key}><h3>{labels[key]}</h3><DecisionValue element={key} decisions={inspected.snapshot.decisions} /><small>{inspected.snapshot.decisions[key].source} · {inspected.snapshot.locks[key] ? 'Locked' : 'Open'} · {inspected.snapshot.approvals[key] ? 'Approved in this snapshot' : 'Not approved'}</small></div>)}<p>Feedback: {inspected.snapshot.note || 'None saved.'}</p></> : <><p className="eyebrow">THE MARGIN</p><h2>Nothing gets lost.</h2><p>Inspect a version to see its exact elements, sources, lock states and approval record.</p></>}</aside></div>}
        {page === 5 && (handoffContent ? handoffContent(session,unsaved,<Button variant="secondary" onClick={() => go(2)}>Review decisions</Button>) : <div className="refined-handoff"><aside><p className="eyebrow">DEVELOPER HANDOFF · v{latest.id}</p><h2>{ready ? 'Ready for the next hands.' : 'A few decisions to make.'}</h2><p>{ready ? 'These choices are approved within this prototype. Production work still needs your creative director’s approval.' : 'Only approved creative values appear in the brief. Approve all five decisions and save outstanding edits to enable export.'}</p><ul className="handoff-checks">{elements.map(key => <li key={key}><span>{current.approvals[key] ? '✓' : '○'}</span>{labels[key]}<strong>{current.approvals[key] ? 'Approved' : 'Pending'}</strong></li>)}</ul><div className="actions"><Button disabled={!ready || busy} onClick={copyBrief}>Copy approved handoff</Button><Button variant="secondary" disabled={!ready || busy} onClick={download}>Download approved .txt</Button><Button variant="secondary" onClick={() => go(2)}>Review decisions</Button></div><p>Includes approved decisions, sources, tokens, responsive layout, interaction requirements and a coding-agent checklist.</p></aside><pre tabIndex={0} aria-label="Structured developer handoff">{unsaved ? `${initialState ? 'UNAPPLIED DRAFT' : 'UNSAVED EDITS'}: save or discard context and feedback edits before exporting.\n\n` : ''}{handoff.text}</pre></div>)}
        <footer className="workspace-footer"><span>Every design begins somewhere.</span><span>{footerText ?? 'Stage 2 prototype · No live AI · Reload resets this notebook'}</span></footer>
      </main>
    </div>
  </div>;
}
