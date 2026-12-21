import type { AIProvider } from '../ai/protocol';
import { directions, idea, questions } from '../before-form/data';

import { elements, labels, type Element, type Values, type Choice, type Decisions, type Flags } from '../ai/creativeTypes';
export { elements, labels, type Element, type Values, type Choice, type Decisions, type Flags } from '../ai/creativeTypes';
export type Project = { name: string; idea: string; answers: string[] };
export type Snapshot = { project: Project; decisions: Decisions; locks: Flags; approvals: Flags; note: string };
export type Revision = {
  id: number; kind: 'start' | 'lock' | 'regenerate' | 'remix' | 'approval' | 'restore' | 'brief' | 'note';
  summary: string; changes: string[]; snapshot: Snapshot; at: string; restoredFrom?: number;
};
export type Session = { current: Snapshot; history: Revision[]; generation: number };
export type Source = { id: string; name: string; rationale: string; decisions: Decisions };

export const sources: Source[] = directions.map((d, i) => ({
  id: String(i), name: d.name, rationale: d.rationale,
  decisions: {
    palette: { value: [...d.colors], source: d.name },
    typography: { value: { display: d.type.split(' + ')[0], body: d.type.split(' + ')[1] }, source: d.name },
    artDirection: { value: d.image, source: d.name },
    layout: { value: d.layout, source: d.name },
    motion: { value: d.motion, source: d.name },
  },
}));
const flags = (): Flags => ({ palette: false, typography: false, artDirection: false, layout: false, motion: false });
export function createSession(at = new Date().toISOString()): Session {
  const current: Snapshot = {
    project: { name: 'AFTER HOURS', idea, answers: questions.map(q => q.answer) },
    decisions: structuredClone(sources[0].decisions), locks: flags(), approvals: flags(), note: '',
  };
  return { current, generation: 0, history: [{ id: 1, kind: 'start', summary: 'Started with Quiet Growth', changes: ['Five elements from Quiet Growth. No approvals yet.'], snapshot: structuredClone(current), at }] };
}
function equal(a: unknown, b: unknown) { return JSON.stringify(a) === JSON.stringify(b); }
export function valueText<K extends Element>(choice: Choice<K>): string {
  if (Array.isArray(choice.value)) return choice.value.join(', ');
  if (typeof choice.value === 'object') return `${choice.value.display} / ${choice.value.body}`;
  return choice.value;
}
function record(session: Session, next: Snapshot, kind: Revision['kind'], summary: string, changes: string[], restoredFrom?: number): Session {
  const current = structuredClone(next);
  return {
    ...session, current,
    history: [...session.history, { id: session.history.length + 1, kind, summary, changes, restoredFrom, snapshot: structuredClone(current), at: new Date().toISOString() }],
  };
}
function assign<K extends Element>(target: Decisions, key: K, choice: Decisions[K]) { target[key] = structuredClone(choice); }
function mergeDecisions(session: Session, candidate: Decisions, kind: 'remix' | 'regenerate', summary: string): Session {
  const next = structuredClone(session.current);
  const changes: string[] = [];
  for (const key of elements) {
    // Locked choices, including their provenance, never enter the replacement path.
    if (next.locks[key] || equal(next.decisions[key], candidate[key])) continue;
    const before = next.decisions[key];
    assign(next.decisions, key, candidate[key]);
    next.approvals[key] = false;
    changes.push(`${labels[key]}: ${before.source} → ${candidate[key].source}. ${valueText(candidate[key])}`);
  }
  if (!changes.length) return session;
  return record(session, next, kind, summary, changes);
}
export function setLock(session: Session, key: Element, locked: boolean): Session {
  if (session.current.locks[key] === locked) return session;
  const next = structuredClone(session.current);
  next.locks[key] = locked;
  return record(session, next, 'lock', `${locked ? 'Locked' : 'Unlocked'} ${labels[key].toLowerCase()}`, [`${labels[key]} ${locked ? 'will be preserved during regeneration and remix' : 'is open to exploration'}.`]);
}
export function previewRemix(session: Session, selections: Record<Element, string>, availableSources = sources): Decisions {
  const candidate = structuredClone(session.current.decisions);
  for (const key of elements) {
    const source = availableSources.find(s => s.id === selections[key]);
    if (!source) throw new Error('Choose a valid source for every element.');
    if (!session.current.locks[key]) assign(candidate, key, source.decisions[key]);
  }
  return candidate;
}
export function remix(session: Session, selections: Record<Element, string>, availableSources = sources): Session {
  return mergeDecisions(session, previewRemix(session, selections, availableSources), 'remix', 'Made a creative remix');
}
export function approve(session: Session, key?: Element): Session {
  const next = structuredClone(session.current);
  const keys = key ? [key] : elements;
  const changes = keys.filter(k => !next.approvals[k]).map(k => { next.approvals[k] = true; return `${labels[k]} approved: ${valueText(next.decisions[k])} (${next.decisions[k].source}).`; });
  return changes.length ? record(session, next, 'approval', key ? `Approved ${labels[key].toLowerCase()}` : 'Approved all current decisions', changes) : session;
}
export function restore(session: Session, id: number): Session {
  const revision = session.history.find(r => r.id === id);
  if (!revision) throw new Error('That version is not available.');
  const next = structuredClone(revision.snapshot);
  // Restoring content is an explicit human edit; old approval events are never renewed implicitly.
  next.approvals = flags();
  const changes = elements.map(k => `${labels[k]}: ${valueText(next.decisions[k])} (${next.decisions[k].source}); ${next.locks[k] ? 'locked' : 'open'}.`);
  return record(session, next, 'restore', `Restored version ${id} as a new draft`, [...changes, 'Restored the brief, notes and locks. Review all restored decisions before approval.'], id);
}
export function updateProject(session: Session, project: Project): Session {
  if (!project.name.trim() || !project.idea.trim() || project.answers.length !== questions.length || project.answers.some(a => !a.trim())) throw new Error('Add a project name, an idea and all three discovery answers.');
  if (equal(session.current.project, project)) return session;
  const next = { ...structuredClone(session.current), project: structuredClone(project), approvals: flags() };
  return record(session, next, 'brief', 'Updated the project brief', ['Project context changed. All five decisions need a new review.']);
}
export function saveNote(session: Session, note: string): Session {
  if (session.current.note === note) return session;
  return record(session, { ...session.current, note, approvals: flags() }, 'note', 'Saved creative feedback', ['Creative feedback changed. Review all five decisions against the new instructions.']);
}

export type GenerationRequest = { project: Project; decisions: Decisions; feedback: string; attempt: number };
export interface CreativeProvider extends AIProvider<GenerationRequest, unknown> {
  propose(request: GenerationRequest, signal: AbortSignal): Promise<unknown>;
}
function object(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function text(value: unknown): value is string { return typeof value === 'string' && value.trim().length > 0 && value.length <= 5000; }
export function parseProposal(raw: unknown): Decisions {
  if (!object(raw)) throw new Error('The provider returned an invalid proposal. Your draft is unchanged.');
  const result = {} as Decisions;
  for (const key of elements) {
    const entry = raw[key];
    if (!object(entry) || !text(entry.source)) throw new Error('The proposal is missing a valid source. Your draft is unchanged.');
    const v = entry.value;
    const valid = key === 'palette'
      ? Array.isArray(v) && v.length === 4 && v.every(c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c))
      : key === 'typography' ? object(v) && text(v.display) && text(v.body) : text(v);
    if (!valid) throw new Error(`The provider returned invalid ${labels[key].toLowerCase()}. Your draft is unchanged.`);
    // Only supported fields cross the provider boundary.
    const value = key === 'palette' ? [...v as string[]] : key === 'typography' ? { display: (v as Values['typography']).display, body: (v as Values['typography']).body } : v;
    assign(result, key, { value, source: entry.source } as Decisions[typeof key]);
  }
  return result;
}
export async function regenerate(session: Session, provider: CreativeProvider, signal: AbortSignal): Promise<Session> {
  if (elements.every(k => session.current.locks[k])) return session;
  const raw = await provider.propose({ project: structuredClone(session.current.project), decisions: structuredClone(session.current.decisions), feedback: session.current.note, attempt: session.generation + 1 }, signal);
  if (signal.aborted) throw new Error('Generation cancelled. Your draft is unchanged.');
  const result = mergeDecisions(session, parseProposal(raw), 'regenerate', `Explored unlocked elements · round ${session.generation + 1}`);
  return { ...result, generation: session.generation + 1 };
}
