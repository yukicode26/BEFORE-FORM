import type { DeveloperHandoffDocument } from '../handoff/bundle';
import type { RefinementData } from '../ai/refinement';
import type { GenerationData } from '../ai/generation';
import { createSession, elements, sources, updateProject, type Project, type Session, type Source, type Element } from '../fieldnotes-refined/domain';
import { createHandoff } from '../fieldnotes-refined/handoff';
import { questions } from '../before-form/data';

export const SCHEMA_VERSION = 2 as const;
export type EditorDraft = { project: Project; note: string; selections: Record<Element, string>; left: string; right: string };
export type DiscoveryQuestion = { id: string; prompt: string };
export type HandoffDocument = { id: string; schemaVersion: 1; revisionId: number; createdAt: string; text: string } | DeveloperHandoffDocument;
export type UsageEvent = { id: string; provider: 'mock'; outcome: 'success' | 'failure' | 'cancelled'; startedAt: string; finishedAt: string; inputTokens: null; outputTokens: null; cost: null };
export type SavedProject = {
  generationData?: GenerationData;
  refinementData?: RefinementData;
  schemaVersion: 2; id: string; createdAt: string; updatedAt: string;
  session: Session; editor: EditorDraft; directions: Source[]; discoveryQuestions: DiscoveryQuestion[];
  handoffs: HandoffDocument[]; usage: UsageEvent[];
};
export type Library = { schemaVersion: 2; activeProjectId: string | null; projects: SavedProject[] };
export type ProjectBackup = { format: 'before-form-project'; schemaVersion: 2; exportedAt: string; project: SavedProject };
// Version 1 is the pre-release storage shape; migration never invents lost history or approvals.
export type LibraryV1 = { schemaVersion: 1; activeProjectId: string | null; projects: { id: string; createdAt: string; updatedAt: string; session: Session }[] };
export const emptyLibrary = (): Library => ({ schemaVersion: SCHEMA_VERSION, activeProjectId: null, projects: [] });
export function draftFor(session: Session, directions = sources): EditorDraft {
  return {
    project: structuredClone(session.current.project), note: session.current.note,
    selections: Object.fromEntries(elements.map(k => [k, directions.find(d => d.name === session.current.decisions[k].source)?.id ?? directions[0].id])) as Record<Element, string>,
    left: directions[0].id, right: directions[1]?.id ?? directions[0].id,
  };
}
export function makeProject(name: string, sample = false, id = crypto.randomUUID(), at = new Date().toISOString()): SavedProject {
  if (!name.trim() || name.trim().length > 120) throw new Error('Use a project name between 1 and 120 characters.');
  const session = createSession(at);
  const project: Project = sample ? { ...session.current.project, name: name.trim() } : { name: name.trim(), idea: '', answers: questions.map(() => '') };
  session.current.project = project;
  session.history[0].snapshot.project = structuredClone(project);
  if (!sample) {
    session.history[0].summary = 'Created a new project';
    session.history[0].changes = ['Add a brief and discovery answers. The starting directions are deterministic examples.'];
  }
  return {
    schemaVersion: 2, id, createdAt: at, updatedAt: at, session, editor: draftFor(session), directions: structuredClone(sources),
    discoveryQuestions: questions.map((q, i) => ({ id: `discovery-${i + 1}`, prompt: q.label })), handoffs: [], usage: [],
  };
}
export function hasDraftEdits(p: SavedProject) { return p.editor.note !== p.session.current.note || JSON.stringify(p.editor.project) !== JSON.stringify(p.session.current.project); }
export function projectStatus(p: SavedProject) {
  if (hasDraftEdits(p)) return 'Editing';
  if (!p.session.current.project.idea.trim()) return 'Idea';
  return elements.every(k => p.session.current.approvals[k]) ? 'Approved' : 'Exploring';
}
export function renameProject(p: SavedProject, name: string): SavedProject {
  if (!name.trim() || name.trim().length > 120) throw new Error('Use a project name between 1 and 120 characters.');
  if (p.session.current.project.name === name.trim() && p.editor.project.name === name.trim()) return p;
  let session: Session;
  const next = { ...p.session.current.project, name: name.trim() };
  if (next.idea.trim() && next.answers.every(a => a.trim())) session = updateProject(p.session, next);
  else {
    session = structuredClone(p.session);
    session.current.project.name = name.trim();
    session.current.approvals = Object.fromEntries(elements.map(k => [k, false])) as typeof session.current.approvals;
    session.history.push({ id: session.history.length + 1, kind: 'brief', summary: 'Renamed the project', changes: ['Project name changed. Review creative decisions again.'], at: new Date().toISOString(), snapshot: structuredClone(session.current) });
  }
  return { ...p, session, editor: { ...p.editor, project: { ...p.editor.project, name: name.trim() } }, updatedAt: new Date().toISOString() };
}
export function duplicateProject(p: SavedProject, id = crypto.randomUUID()): SavedProject {
  // Keep historical snapshots and handoffs exact; the new identity and current name are independent.
  const copy = renameProject(structuredClone(p), `${p.session.current.project.name.slice(0, 113)} (copy)`);
  const at = new Date().toISOString();
  return { ...copy, id, createdAt: at, updatedAt: at };
}
export function captureHandoff(p: SavedProject, text: string): SavedProject {
  const result = createHandoff(p.session);
  if (!result.ready || hasDraftEdits(p) || result.text !== text) throw new Error('Approve the saved decisions before recording a handoff.');
  if (p.handoffs.some(h => h.revisionId === p.session.history.length && h.text === text)) return p;
  return { ...p, handoffs: [...p.handoffs, { id: crypto.randomUUID(), schemaVersion: 1, revisionId: p.session.history.length, createdAt: new Date().toISOString(), text }] };
}
export function backupProject(p: SavedProject): string {
  const backup: ProjectBackup = { format: 'before-form-project', schemaVersion: 2, exportedAt: new Date().toISOString(), project: structuredClone(p) };
  return JSON.stringify(backup, null, 2);
}
