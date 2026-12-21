import { elements, type Element, type Flags, type Values } from './creativeTypes.ts';
import { AIError, object, parseBrief, type Brief } from './protocol.ts';
import { isModelId, type ModelId } from './models.ts';
export type RefinementRequest = {
  operation: 'refine-direction'; requestId: string; model: ModelId; brief: Brief;
  context: Values; locks: Flags; requested: Element[]; feedback: string; constraints: string;
  outputLanguage: 'en' | 'ja'; purpose: 'refine' | 'remix';
};
export type RefinementResult = { changes: Partial<Values>; rationale: string };
const fail = (): never => { throw new AIError('invalid_refinement', 'The refinement format is invalid. No creative decisions were changed.'); };
export function exact(value: unknown, keys: readonly string[]) {
  const o = object(value);
  if (Object.keys(o).length !== keys.length || keys.some(k => !Object.hasOwn(o, k))) return fail();
  return o;
}
function text(v: unknown, max: number, empty = false): string {
  if (typeof v !== 'string' || v.length > max || (!empty && !v.trim())) return fail();
  return v;
}
export function parseValue<K extends Element>(key: K, v: unknown): Values[K] {
  if (key === 'palette') {
    if (!Array.isArray(v) || v.length !== 4 || !v.every(c => typeof c === 'string' && /^#[\da-f]{6}$/i.test(c))) return fail();
    return [...v] as Values[K];
  }
  if (key === 'typography') {
    const t = exact(v, ['display', 'body']);
    return { display: text(t.display, 120), body: text(t.body, 120) } as Values[K];
  }
  return text(v, 1200) as Values[K];
}
export function parseRefinementRequest(raw: unknown): RefinementRequest {
  const r = exact(raw, ['operation','requestId','model','brief','context','locks','requested','feedback','constraints','outputLanguage','purpose']);
  if (r.operation !== 'refine-direction' || typeof r.requestId !== 'string' || !/^[a-f\d-]{36}$/i.test(r.requestId) || !isModelId(r.model) || !['en','ja'].includes(String(r.outputLanguage)) || !['refine','remix'].includes(String(r.purpose))) return fail();
  exact(r.brief, ['name','idea','answers']);
  const c = exact(r.context, elements), l = exact(r.locks, elements);
  if (elements.some(k => typeof l[k] !== 'boolean') || !Array.isArray(r.requested) || !r.requested.length || r.requested.length > 5 || new Set(r.requested).size !== r.requested.length || r.requested.some(k => !elements.includes(k) || l[k])) return fail();
  const context = Object.fromEntries(elements.map(k => [k, parseValue(k, c[k])])) as Values;
  return { operation: 'refine-direction', requestId: r.requestId, model: r.model, brief: parseBrief(r.brief), context, locks: { ...l } as Flags, requested: [...r.requested] as Element[], feedback: text(r.feedback, 2000), constraints: text(r.constraints, 2000, true), outputLanguage: r.outputLanguage as 'en'|'ja', purpose: r.purpose as 'refine'|'remix' };
}
export function parseRefinementResult(raw: unknown, requested: Element[]): RefinementResult {
  const r = exact(raw, ['changes','rationale']), c = exact(r.changes, requested);
  return { changes: Object.fromEntries(requested.map(k => [k, parseValue(k, c[k])])), rationale: text(r.rationale, 1600) };
}
export function refinementSchema(requested: Element[]) {
  const string = { type: 'string' };
  const properties = Object.fromEntries(requested.map(k => [k, k === 'palette' ? { type: 'array', items: string, description: 'Exactly four #RRGGBB colours.' } : k === 'typography' ? { type: 'object', properties: { display: string, body: string }, required: ['display','body'], additionalProperties: false } : string]));
  return { type: 'object', properties: { changes: { type: 'object', properties, required: requested, additionalProperties: false }, rationale: string }, required: ['changes','rationale'], additionalProperties: false };
}
