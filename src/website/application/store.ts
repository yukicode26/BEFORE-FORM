import { captureDeveloperHandoff } from '../handoff/documents';
import type { DeveloperHandoffDocument, HandoffBundle } from '../handoff/bundle';
import { applyRefinement, validateRefinementData, type RefinementRecord } from '../ai/refinement';
import { applyProposal, validateGenerationData, type GenerationRecord, type GenerationData } from '../ai/generation';
import { draftFor, hasDraftEdits } from './model';
import { savedRemixSources } from './remixSources';
import { toSources } from '../ai/service';
import { elements } from '../fieldnotes-refined/domain';
import type { Source, Session } from '../fieldnotes-refined/domain';
import { backupProject, captureHandoff, duplicateProject, emptyLibrary, makeProject, renameProject, type EditorDraft, type Library, type SavedProject, type UsageEvent } from './model';
import { decodeLibrary, encodeLibrary, parseBackup } from './schema';
import { StorageConflict, type StorageAdapter } from './storage';

// Stored parsers and domain builders can use different object-key order.
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
  return value;
}

export type ApplicationState = { library: Library; loading: boolean; dirty: boolean; saving: boolean; error: string; blocked: boolean; recoveryKey: string | null };
export class ProjectStore {
  private state: ApplicationState = { library: emptyLibrary(), loading: true, dirty: false, saving: false, error: '', blocked: false, recoveryKey: null };
  private listeners = new Set<() => void>();
  private expected: string | null | undefined;
  private started: Promise<void> | undefined;
  private queue = Promise.resolve();
  private adapter: StorageAdapter;
  constructor(adapter: StorageAdapter) { this.adapter = adapter; }
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private publish(patch: Partial<ApplicationState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach(fn => fn()); }
  load = () => {
    this.started ??= (async () => {
      try {
        const raw = await this.adapter.read();
        this.expected = raw;
        const decoded = raw === null ? { library: emptyLibrary(), migrated: false } : decodeLibrary(raw);
        this.publish({ library: decoded.library, loading: false, blocked: decoded.migrated, dirty: decoded.migrated, error: decoded.migrated ? 'Older saved data was restored. Keep a recovery copy and upgrade before saving.' : '' });
      } catch (e) { this.publish({ loading: false, blocked: true, error: `Saved projects could not be loaded. Original data is untouched. ${message(e)}` }); }
    })();
    return this.started;
  };
  private change(library: Library) {
    this.publish({ library, dirty: true });
    if (!this.state.blocked && !this.state.error) void this.save();
  }
  private update(id: string, change: (p: SavedProject) => SavedProject) {
    const p = this.state.library.projects.find(p => p.id === id);
    if (!p) return;
    const next = change(p);
    if (next === p || JSON.stringify(next) === JSON.stringify(p)) return;
    this.change({ ...this.state.library, projects: this.state.library.projects.map(p => p.id === id ? { ...next, updatedAt: new Date().toISOString() } : p) });
  }
  create(name: string, sample = false) {
    const p = makeProject(name, sample);
    this.change({ ...this.state.library, activeProjectId: p.id, projects: [...this.state.library.projects, p] });
    return p.id;
  }
  rename(id: string, name: string) { this.update(id, p => renameProject(p, name)); }
  duplicate(id: string) {
    const original = this.state.library.projects.find(p => p.id === id);
    if (!original) throw new Error('Project not found.');
    const p = duplicateProject(original);
    this.change({ ...this.state.library, projects: [...this.state.library.projects, p] });
    return p.id;
  }
  recordRefinement(id: string, record: RefinementRecord) {
    this.update(id, p => {
      const records = p.refinementData?.records ?? [];
      const existing = records.find(r=>r.id===record.id);
      if (existing && existing.status !== 'generating') throw new Error('Completed refinements cannot be overwritten.');
      const next = existing ? records.map(r=>r.id===record.id ? structuredClone(record) : r) : [...records,structuredClone(record)];
      return { ...p, refinementData: validateRefinementData({schemaVersion:1,records:next},p.session) };
    });
  }
  decideRefinement(id: string, recordId: string, accepted: import('../fieldnotes-refined/domain').Element[] | null) {
    this.update(id, p => {
      const record = p.refinementData?.records.find(r=>r.id===recordId);
      if (!record || record.status!=='success' || record.disposition!=='pending' || !record.result) throw new Error('Choose a pending valid refinement.');
      if (accepted && (hasDraftEdits(p) || p.session.history.length!==record.baseRevision)) throw new Error('Your working direction changed. Generate a fresh proposal before applying. Existing versions are preserved.');
      const session = accepted ? applyRefinement(p.session,record.result,accepted,`AI refinement · ${record.mode} · ${record.request.model}`) : p.session;
      if (accepted && session===p.session) throw new Error('No unlocked changes selected.');
      const updated: RefinementRecord = {...record, disposition:accepted?'accepted':'rejected',accepted:accepted??[],appliedRevision:accepted?session.history.at(-1)!.id:null};
      const refinementData = validateRefinementData({schemaVersion:1,records:p.refinementData!.records.map(r=>r.id===recordId?updated:r)},session);
      return {...p,session,editor:accepted?draftFor(session,p.directions):p.editor,refinementData};
    });
  }
  recordGeneration(id: string, record: GenerationRecord) {
    this.update(id, p => {
      const g: GenerationData = p.generationData ?? { schemaVersion: 1, originalDirections: structuredClone(p.directions), records: [], applications: [] };
      const existing = g.records.find(r => r.id === record.id);
      if (existing && existing.status !== 'generating') throw new Error('A completed generation record cannot be overwritten.');
      const records = existing ? g.records.map(r=>r.id===record.id ? structuredClone(record) : r) : [...g.records, structuredClone(record)];
      return { ...p, generationData: validateGenerationData({ ...g, records }, p.session.history.length) };
    });
  }
  applyGeneratedProposal(id: string, generationId: string, directionId: string) {
    this.update(id, p => {
      if (hasDraftEdits(p)) throw new Error('Save or discard pending brief/feedback edits before applying a proposal.');
      const g = p.generationData, record = g?.records.find(r=>r.id===generationId && r.status==='success');
      const selected = record?.directions.find(d=>d.id===directionId);
      if (!g || !record || !selected) throw new Error('Choose a saved valid proposal first.');
      const session = applyProposal(p.session, selected, record.directions);
      if (session === p.session) return p;
      return { ...p, session, directions: structuredClone(record.directions), editor: draftFor(session, record.directions), generationData: { ...g, applications: [...g.applications, { generationId, directionId, revisionId: session.history.length, at: new Date().toISOString() }] } };
    });
  }
  saveDirectionDraft(original: SavedProject, directions: Source[]) {
    // Validate again at the storage boundary; never replace the originating project.
    const validated = toSources({ directions: directions.map(d => ({ name: d.name, rationale: d.rationale, ...Object.fromEntries(elements.map(k => [k, d.decisions[k].value])) })) } as Parameters<typeof toSources>[0]);
    const p = duplicateProject(original);
    p.directions = validated;
    const revision = p.session.history.at(-1)!;
    revision.summary = 'Kept three proposed directions in an independent draft';
    revision.changes.push('The original project is unchanged. Existing locks and exact decisions are retained; new suggestions require human selection.');
    p.editor = { ...p.editor, selections: Object.fromEntries(elements.map(k => [k, validated[0].id])) as typeof p.editor.selections, left: validated[0].id, right: validated[1].id };
    this.change({ ...this.state.library, activeProjectId: p.id, projects: [...this.state.library.projects, p] });
    return p.id;
  }
  delete(id: string) {
    const projects = this.state.library.projects.filter(p => p.id !== id);
    this.change({ ...this.state.library, projects, activeProjectId: this.state.library.activeProjectId === id ? null : this.state.library.activeProjectId });
  }
  open(id: string | null) {
    if (id !== null && !this.state.library.projects.some(p => p.id === id)) throw new Error('Project not found.');
    if (this.state.library.activeProjectId === id) return;
    this.change({ ...this.state.library, activeProjectId: id });
  }
  updateCreative(id: string, session: Session, editor: EditorDraft) {
    this.update(id, p => {
      // A delayed view must never replace newer or divergent creative history.
      const existingHistory = p.session.history;
      if (session.history.length < existingHistory.length || (existingHistory.length > 1 && JSON.stringify(canonical(session.history.slice(0, existingHistory.length))) !== JSON.stringify(canonical(existingHistory)))) return p;
      if (JSON.stringify(p.session) === JSON.stringify(session) && JSON.stringify(p.editor) === JSON.stringify(editor)) return p;
      const applications = [...(p.generationData?.applications ?? [])];
      // The exact source/value match, rather than its display name, establishes origin.
      for (const revision of session.history.slice(existingHistory.length)) {
        if (revision.kind !== 'remix') continue;
        const before = session.history[revision.id - 2]?.snapshot;
        for (const entry of savedRemixSources(p)) {
          const selected = elements.filter(k => editor.selections[k] === entry.source.id && before && !before.locks[k]
            && JSON.stringify(canonical(before.decisions[k])) !== JSON.stringify(canonical(revision.snapshot.decisions[k]))
            && JSON.stringify(canonical(entry.source.decisions[k])) === JSON.stringify(canonical(revision.snapshot.decisions[k])));
          if (selected.length) applications.push({ generationId: entry.generationId, directionId: entry.directionId, revisionId: revision.id, at: revision.at, elements: selected });
        }
      }
      return { ...p, session: structuredClone(session), editor: structuredClone(editor), ...(p.generationData ? { generationData: { ...p.generationData, applications } } : {}) };
    });
  }
  recordDeveloperHandoff(id:string,expected:HandoffBundle):DeveloperHandoffDocument {
    let document:DeveloperHandoffDocument|undefined;
    this.update(id,p=>{const captured=captureDeveloperHandoff(p,expected);document=captured.document;return captured.project;});
    if(!document)throw new Error('The handoff project is no longer available.');
    return structuredClone(document);
  }
  recordHandoff(id: string, text: string) { this.update(id, p => captureHandoff(p, text)); }
  recordUsage(id: string, usage: UsageEvent) { this.update(id, p => ({ ...p, usage: [...p.usage, usage] })); }
  export(id: string) { const p = this.state.library.projects.find(p => p.id === id); if (!p) throw new Error('Project not found.'); return backupProject(p); }
  import(raw: string) {
    const original = parseBackup(raw);
    const p = structuredClone(original);
    p.id = crypto.randomUUID();
    // Imports always receive a new identity; a name collision never replaces a saved project.
    this.change({ ...this.state.library, activeProjectId: p.id, projects: [...this.state.library.projects, p] });
    return p.id;
  }
  rawRecovery() { return this.expected ?? ''; }
  hasStoredBytes() { return this.expected !== undefined && this.expected !== null; }
  save = (): Promise<void> => {
    this.queue = this.queue.then(async () => {
      if (!this.state.dirty || this.state.blocked) return;
      this.publish({ saving: true });
      const library = this.state.library;
      try {
        if (this.expected === undefined) {
          const raw = await this.adapter.read(); this.expected = raw;
          if (raw !== null) throw new StorageConflict();
        }
        const raw = encodeLibrary(library);
        await this.adapter.write(this.expected, raw);
        this.expected = raw;
        this.publish({ dirty: library !== this.state.library, saving: false, error: '' });
      } catch (e) { this.publish({ saving: false, blocked: e instanceof StorageConflict, error: `Changes are not saved on this device. ${message(e)} Export a project backup while you resolve storage access or space.` }); }
    });
    return this.queue;
  };
  retry = async () => { this.publish({ error: '' }); await this.save(); };
  recover = async () => {
    await this.queue;
    const library = this.state.library;
    try {
      if (this.expected === undefined) this.expected = await this.adapter.read();
      if (this.expected === null) { this.publish({ blocked: false, dirty: true, error: '' }); await this.save(); return; }
      const key = await this.adapter.archive(this.expected);
      const raw = encodeLibrary(library);
      await this.adapter.write(this.expected, raw);
      this.expected = raw;
      this.publish({ blocked: false, dirty: library !== this.state.library, error: '', recoveryKey: key });
      if (this.state.dirty) await this.save();
    } catch (e) { this.publish({ error: `Recovery was not completed. Original stored data remains protected. ${message(e)}`, blocked: true }); }
  };
  reload = async () => {
    await this.queue;
    this.started = undefined;
    this.publish({ loading: true, error: '', blocked: false });
    await this.load();
  };
  externalChange = () => this.publish({ blocked: true, error: 'Saved projects changed in another tab. Your current projects remain in memory. Export unsaved work before reloading the saved library.' });
  settled = () => this.queue;
}
function message(e: unknown) { return e instanceof Error ? e.message : 'Storage is unavailable.'; }
