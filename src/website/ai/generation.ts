import { elements, parseProposal, remix, type Element, type Project, type Session, type Source } from '../fieldnotes-refined/domain';
import { isModelId, type ModelId } from './models';
import { object, type Usage } from './protocol';
export type GenerationStatus = 'generating' | 'success' | 'failed' | 'cancelled' | 'budget-exceeded' | 'api-unavailable' | 'interrupted';
export type GenerationRecord = { id: string; projectId: string; projectName: string; brief: Project; model: ModelId; mode: 'mock' | 'live'; startedAt: string; finishedAt: string | null; status: GenerationStatus; directions: Source[]; usage: Usage | null; message: string };
export type ProposalApplication = { generationId: string; directionId: string; revisionId: number; at: string; elements?: Element[] };
export type GenerationData = { schemaVersion: 1; originalDirections: Source[]; records: GenerationRecord[]; applications: ProposalApplication[] };
const bad = (): never => { throw new Error('The saved generation history is invalid or uses an unsupported version. Original data is preserved.'); };
function text(v: unknown, max = 8000, empty = false): string { if (typeof v !== 'string' || v.length > max || (!empty && !v.trim())) return bad(); return v; }
function timestamp(v: unknown) { const s = text(v, 40); if (!Number.isFinite(Date.parse(s)) || new Date(s).toISOString() !== s) return bad(); return s; }
function array(v: unknown, max: number): unknown[] { if (!Array.isArray(v) || v.length > max) return bad(); return v; }
function integer(v: unknown) { if (!Number.isSafeInteger(v) || Number(v) < 0) return bad(); return Number(v); }
export function validateSources(v: unknown): Source[] {
  const sources = array(v, 3).map(raw => { const d = object(raw); return { id: text(d.id, 120), name: text(d.name, 120), rationale: text(d.rationale), decisions: parseProposal(d.decisions) }; });
  if (sources.length !== 3 || new Set(sources.map(d => d.id)).size !== 3 || new Set(sources.map(d => d.name)).size !== 3) return bad();
  return sources;
}
export function validateGenerationData(value: unknown, historyLength: number): GenerationData {
  const g = object(value); if (g.schemaVersion !== 1) return bad();
  const originalDirections = validateSources(g.originalDirections);
  const records = array(g.records, 1000).map(raw => {
    const r = object(raw), b = object(r.brief);
    if (!isModelId(r.model) || !['mock', 'live'].includes(String(r.mode)) || !['generating','success','failed','cancelled','budget-exceeded','api-unavailable','interrupted'].includes(String(r.status))) return bad();
    const answers = array(b.answers, 3).map(a => text(a, 8000, true)); if (answers.length !== 3) return bad();
    const brief = { name: text(b.name, 120), idea: text(b.idea, 8000, true), answers };
    const directions = r.status === 'success' ? validateSources(r.directions) : array(r.directions, 0) as Source[];
    let usage: Usage | null = null;
    if (r.usage !== null) { const u = object(r.usage); if (r.mode !== 'live' || u.model !== r.model || typeof u.estimatedUsd !== 'number' || !Number.isFinite(u.estimatedUsd) || u.estimatedUsd < 0) return bad(); usage = { model: r.model, inputTokens: integer(u.inputTokens), outputTokens: integer(u.outputTokens), estimatedUsd: u.estimatedUsd }; }
    if (r.status === 'success' && r.mode === 'live' && !usage) return bad();
    const startedAt = timestamp(r.startedAt), finishedAt = r.finishedAt === null ? null : timestamp(r.finishedAt);
    if ((r.status === 'generating') !== (finishedAt === null) || (finishedAt && finishedAt < startedAt)) return bad();
    return { id: text(r.id, 120), projectId: text(r.projectId, 120), projectName: text(r.projectName, 120), brief, model: r.model, mode: r.mode as GenerationRecord['mode'], startedAt, finishedAt, status: r.status as GenerationStatus, directions, usage, message: text(r.message, 1000, true) };
  });
  if (new Set(records.map(r => r.id)).size !== records.length) return bad();
  const applications = array(g.applications, 5000).map(raw => { const a = object(raw), generationId = text(a.generationId, 120), directionId = text(a.directionId, 120), revisionId = integer(a.revisionId); const record = records.find(r=>r.id===generationId); if (!record || record.status !== 'success' || !record.directions.some(d=>d.id===directionId) || revisionId < 1 || revisionId > historyLength) return bad(); const selected = a.elements === undefined ? undefined : array(a.elements, elements.length); if (selected && (!selected.length || new Set(selected).size !== selected.length || selected.some(k=>!elements.includes(k as Element)))) return bad(); return { generationId, directionId, revisionId, at: timestamp(a.at), ...(selected ? { elements: selected as Element[] } : {}) }; });
  return { schemaVersion: 1, originalDirections, records, applications };
}
export function applyProposal(session: Session, source: Source, sources: Source[]): Session {
  return remix(session, Object.fromEntries(elements.map(k => [k, source.id])) as Record<typeof elements[number], string>, sources);
}
