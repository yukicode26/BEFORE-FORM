import { createDeveloperHandoff, renderHandoff, same } from '../handoff/bundle';
import { validateRefinementData } from '../ai/refinement';
import { validateGenerationData } from '../ai/generation';
import { elements, parseProposal, type Project, type Snapshot, type Session, type Revision, type Flags, type Source } from '../fieldnotes-refined/domain';
import { createHandoff } from '../fieldnotes-refined/handoff';
import { draftFor, type EditorDraft, type SavedProject, type Library, type LibraryV1, type UsageEvent } from './model';
import { sources } from '../fieldnotes-refined/domain';
import { questions } from '../before-form/data';
import { remixSources } from './remixSources';

export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const fail = (message = 'The saved data does not match the expected project schema.'): never => { throw new Error(message); };
function obj(v: unknown): Record<string, unknown> { if (!v || typeof v !== 'object' || Array.isArray(v)) return fail(); return v as Record<string, unknown>; }
function str(v: unknown, max = 8000, empty = false): string { if (typeof v !== 'string' || v.length > max || (!empty && !v.trim())) return fail(); return v; }
function num(v: unknown): number { if (!Number.isSafeInteger(v) || (v as number) < 0) return fail(); return v as number; }
function date(v: unknown): string { const s = str(v, 40); if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) || (!Number.isFinite(Date.parse(s)) || new Date(s).toISOString() !== s)) return fail(); return s; }
function list(v: unknown, max = 10000): unknown[] { if (!Array.isArray(v) || v.length > max) return fail(); return v; }
function flags(v: unknown): Flags { const o = obj(v); for (const k of elements) if (typeof o[k] !== 'boolean') fail(); return Object.fromEntries(elements.map(k => [k, o[k]])) as Flags; }
function project(v: unknown, draft = false): Project { const o = obj(v); const answers = list(o.answers, 3).map(a => str(a, 8000, true)); if (answers.length !== 3) fail(); return { name: str(o.name, 120, draft), idea: str(o.idea, 8000, true), answers }; }
function snapshot(v: unknown): Snapshot { const o = obj(v); const context = project(o.project);
  if (elements.some(k => flags(o.approvals)[k]) && (!context.idea.trim() || context.answers.some(a => !a.trim()))) fail('Approved choices need a complete brief.');
  return { project: context, decisions: parseProposal(o.decisions), locks: flags(o.locks), approvals: flags(o.approvals), note: str(o.note, 8000, true) }; }
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function parseSession(v: unknown): Session {
  const o = obj(v);
  const current = snapshot(o.current);
  const history: Revision[] = list(o.history, 5000).map((v, i) => {
    const r = obj(v); const kind = str(r.kind);
    if (i > 0 && kind === 'start') fail();
    if (!['start','lock','regenerate','remix','approval','restore','brief','note'].includes(kind) || r.id !== i + 1) fail();
    const restoredFrom = r.restoredFrom === undefined ? undefined : num(r.restoredFrom);
    if (kind === 'restore' ? !restoredFrom || restoredFrom > i : restoredFrom !== undefined) fail();
    return { id: i + 1, kind: kind as Revision['kind'], summary: str(r.summary), changes: list(r.changes, 100).map(c => str(c)), at: date(r.at), restoredFrom, snapshot: snapshot(r.snapshot) };
  });
  if (!history.length || history[0].kind !== 'start' || elements.some(k => history[0].snapshot.approvals[k]) || !equal(current, history.at(-1)!.snapshot)) fail('The project history and current draft do not agree.');
  for (let i = 1; i < history.length; i++) {
    const r = history[i], a = history[i - 1].snapshot, b = r.snapshot;
    const contextChanged = !equal(a.project, b.project) || a.note !== b.note;
    for (const k of elements) {
      const changed = !equal(a.decisions[k], b.decisions[k]);
      if ((r.kind === 'restore' || contextChanged || changed) && b.approvals[k]) fail('Changed or restored choices cannot retain approval.');
      if (!a.approvals[k] && b.approvals[k] && r.kind !== 'approval') fail('Approval is missing its human decision record.');
      if (a.locks[k] && changed && ['regenerate','remix'].includes(r.kind)) fail('A stored generation changed a locked choice.');
    }
    if (r.kind === 'approval' && (contextChanged || !equal(a.decisions, b.decisions) || !equal(a.locks, b.locks))) fail('An approval cannot change the creative draft.');
    if (r.kind === 'restore') {
      const original = history[r.restoredFrom! - 1].snapshot;
      if (!equal({ ...b, approvals: undefined }, { ...original, approvals: undefined })) fail('The restored snapshot does not match its source version.');
    }
  }
  return { current, history, generation: num(o.generation) };
}
function direction(v: unknown): Source { const o = obj(v); return { id: str(o.id, 120), name: str(o.name, 120), rationale: str(o.rationale), decisions: parseProposal(o.decisions) }; }
function editor(v: unknown, directions: Source[]): EditorDraft {
  const o = obj(v), picks = obj(o.selections);
  const ids = directions.map(d => d.id);
  const left = str(o.left, 120), right = str(o.right, 120);
  if (!ids.includes(left) || !ids.includes(right)) fail();
  const selections = Object.fromEntries(elements.map(k => { const id = str(picks[k], 120); if (!ids.includes(id)) fail(); return [k, id]; })) as EditorDraft['selections'];
  return { project: project(o.project, true), note: str(o.note, 8000, true), selections, left, right };
}
export function parseSavedProject(v: unknown): SavedProject {
  const o = obj(v); if (o.schemaVersion !== 2) fail('This project version is not supported. The original data has been preserved.');
  const session = parseSession(o.session);
  const directions = list(o.directions, 3).map(direction);
  if (directions.length !== 3 || new Set(directions.map(d => d.id)).size !== 3 || new Set(directions.map(d => d.name)).size !== 3) fail();
  const discoveryQuestions = list(o.discoveryQuestions, 3).map(v => { const q = obj(v); return { id: str(q.id, 120), prompt: str(q.prompt) }; });
  if (discoveryQuestions.length !== 3 || new Set(discoveryQuestions.map(q => q.id)).size !== 3) fail();
  // Stage 2 uses these fixed prompts; reject mismatched wording rather than silently relabelling answers.
  if (discoveryQuestions.some((q, i) => q.prompt !== questions[i].label)) fail('These discovery prompts are not supported by this application version.');
  const generationData = o.generationData === undefined ? undefined : validateGenerationData(o.generationData, session.history.length);
  const attributed = new Set<string>();
  for (const application of generationData?.applications ?? []) {
    if (!application.elements) continue; // Preserve legacy whole-proposal application records.
    const revision = session.history[application.revisionId - 1], before = session.history[application.revisionId - 2]?.snapshot;
    const source = generationData!.records.find(r => r.id === application.generationId)!.directions.find(d => d.id === application.directionId)!;
    for (const key of application.elements) {
      const identity = `${application.revisionId}:${key}`;
      if (!before || revision.kind !== 'remix' || before.locks[key] || same(before.decisions[key], revision.snapshot.decisions[key])
        || !same(source.decisions[key], revision.snapshot.decisions[key]) || attributed.has(identity)) fail('Remix provenance does not match its saved decision.');
      attributed.add(identity);
    }
  }
  const refinementData = o.refinementData === undefined ? undefined : validateRefinementData(o.refinementData, session);
  const handoffs = list(o.handoffs, 2000).map(v => {
    const h = obj(v), revisionId = num(h.revisionId);
    if ((h.schemaVersion !== 1 && h.schemaVersion !== 2) || revisionId < 1 || revisionId > session.history.length) fail();
    const text = str(h.text, h.schemaVersion === 2 ? 500000 : 120000);
    const historical = { ...session, current: session.history[revisionId - 1].snapshot, history: session.history.slice(0, revisionId) };
    if (h.schemaVersion === 2) {
      const rawBundle = obj(h.bundle), identity = obj(rawBundle.project);
      const bundle = createDeveloperHandoff(historical, { projectId: str(identity.id,120), generationData, refinementData });
      if (!bundle.readiness.ready || !same(rawBundle,bundle) || text !== renderHandoff(bundle).markdown) fail('A developer handoff does not match its approved revision.');
      return { id:str(h.id,120), schemaVersion:2 as const, revisionId, createdAt:date(h.createdAt), text, bundle };
    }
    const expected = createHandoff(historical);
    if (!expected.ready || expected.text !== text) fail('A handoff does not match its approved revision.');
    return { id: str(h.id, 120), schemaVersion: 1 as const, revisionId, createdAt: date(h.createdAt), text };
  });
  const usage: UsageEvent[] = list(o.usage, 10000).map(v => {
    const u = obj(v);
    if (u.provider !== 'mock' || !['success','failure','cancelled'].includes(String(u.outcome)) || u.inputTokens !== null || u.outputTokens !== null || u.cost !== null) fail('Unsupported usage record.');
    return { id: str(u.id, 120), provider: 'mock', outcome: u.outcome as UsageEvent['outcome'], startedAt: date(u.startedAt), finishedAt: date(u.finishedAt), inputTokens: null, outputTokens: null, cost: null };
  });
  if (new Set(handoffs.map(h => h.id)).size !== handoffs.length || new Set(usage.map(u => u.id)).size !== usage.length) fail('Duplicate document or usage identities.');
  return { ...(refinementData === undefined ? {} : { refinementData }), ...(generationData === undefined ? {} : { generationData }), schemaVersion: 2, id: str(o.id, 120), createdAt: date(o.createdAt), updatedAt: date(o.updatedAt), session, editor: editor(o.editor, remixSources({ directions, generationData })), directions, discoveryQuestions, handoffs, usage };
}
export function parseJSON(raw: string): unknown {
  if (new TextEncoder().encode(raw).length > MAX_BACKUP_BYTES) fail('This backup is larger than the supported 5 MB limit.');
  try { return JSON.parse(raw); } catch { return fail('This file is not valid JSON. No existing project was changed.'); }
}
export function decodeLibrary(raw: string): { library: Library; migrated: boolean } {
  const o = obj(parseJSON(raw));
  if (o.schemaVersion === 1) {
    const old = o as unknown as LibraryV1;
    const projects = list(old.projects, 200).map(v => {
      const p = obj(v), session = parseSession(p.session);
      return parseSavedProject({ ...p, schemaVersion: 2, session, directions: sources, discoveryQuestions: questions.map((q, i) => ({ id: `discovery-${i + 1}`, prompt: q.label })), editor: draftFor(session), handoffs: [], usage: [] });
    });
    return { library: validateLibrary({ schemaVersion: 2, projects, activeProjectId: o.activeProjectId }), migrated: true };
  }
  return { library: validateLibrary(o), migrated: false };
}
export function validateLibrary(v: unknown): Library {
  const o = obj(v); if (o.schemaVersion !== 2) fail('This saved library uses an incompatible schema version. It has not been overwritten.');
  const projects = list(o.projects, 200).map(parseSavedProject);
  if (new Set(projects.map(p => p.id)).size !== projects.length) fail('Duplicate project identities in saved data.');
  const activeProjectId = o.activeProjectId === null ? null : str(o.activeProjectId, 120);
  if (activeProjectId !== null && !projects.some(p => p.id === activeProjectId)) fail();
  return { schemaVersion: 2, projects, activeProjectId };
}
export function parseBackup(raw: string): SavedProject {
  const o = obj(parseJSON(raw));
  if (o.format !== 'before-form-project' || o.schemaVersion !== 2) fail('Choose a supported BEFORE FORM project backup.');
  date(o.exportedAt);
  return parseSavedProject(o.project);
}

export function encodeLibrary(library: Library): string {
  const raw = JSON.stringify(validateLibrary(library));
  if (new TextEncoder().encode(raw).length > MAX_BACKUP_BYTES) throw new Error('The local library exceeds 5 MB. Export project backups and reduce the local library before retrying.');
  return raw;
}
