import { isModelId } from './models.ts';
// This module is shared by browser and server; it has no environment access.
export interface AIProvider<Request, Response> { propose(request: Request, signal: AbortSignal): Promise<Response> }
export type Brief = { name: string; idea: string; answers: string[] };
export type Direction = { name: string; rationale: string; palette: string[]; typography: { display: string; body: string }; artDirection: string; layout: string; motion: string };
export type DirectionResult = { directions: Direction[] };
export type Usage = { model: string; inputTokens: number; outputTokens: number; estimatedUsd: number };
export type GenerationResponse = DirectionResult & { requestId: string; mode: 'live'; usage: Usage };
export const OPERATION = 'generate-directions' as const;
export const MAX_BODY_BYTES = 24_000;
export class AIError extends Error {
  status: number;
  code: string;
  constructor(code: string, message: string, status = 400) { super(message); this.code = code; this.status = status; }
}
const invalid = () => new AIError('invalid_data', 'The AI request or response has an invalid format. No creative decisions were changed.');
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalid();
  return value as Record<string, unknown>;
}
function text(value: unknown, max: number) { if (typeof value !== 'string' || !value.trim() || value.length > max) throw invalid(); return value; }
export function parseBrief(value: unknown): Brief {
  const p = object(value);
  if (!Array.isArray(p.answers) || p.answers.length !== 3) throw invalid();
  return { name: text(p.name, 120), idea: text(p.idea, 4000), answers: p.answers.map(a => text(a, 1500)) };
}
export function parseDirections(value: unknown): DirectionResult {
  const root = object(value);
  if (!Array.isArray(root.directions) || root.directions.length !== 3) throw invalid();
  const directions = root.directions.map(raw => {
    const d = object(raw), t = object(d.typography);
    if (!Array.isArray(d.palette) || d.palette.length !== 4 || !d.palette.every(c => typeof c === 'string' && /^#[\da-f]{6}$/i.test(c))) throw invalid();
    return { name: text(d.name, 120), rationale: text(d.rationale, 1200), palette: [...d.palette] as string[], typography: { display: text(t.display, 120), body: text(t.body, 120) }, artDirection: text(d.artDirection, 1200), layout: text(d.layout, 1200), motion: text(d.motion, 1200) };
  });
  if (new Set(directions.map(d => d.name.trim().toLowerCase())).size !== 3) throw invalid();
  if (new Set(directions.map(d => JSON.stringify([d.palette, d.typography, d.artDirection, d.layout, d.motion]))).size !== 3) throw invalid();
  return { directions };
}
export function parseRequest(raw: unknown) {
  const r = object(raw);
  if (Object.keys(r).some(k => !['operation', 'requestId', 'brief', 'model'].includes(k)) || r.operation !== OPERATION || typeof r.requestId !== 'string' || !/^[a-f\d-]{36}$/i.test(r.requestId)) throw invalid();
  if (r.model !== undefined && !isModelId(r.model)) throw new AIError('model', 'Choose a supported Claude model.', 400);
  return { operation: OPERATION, requestId: r.requestId, brief: parseBrief(r.brief), ...(r.model === undefined ? {} : { model: r.model }) };
}
const string = { type: 'string' };
const directionProperties = { name: string, rationale: string, palette: { type: 'array', items: string, description: 'Exactly four #RRGGBB colours.' }, typography: { type: 'object', properties: { display: string, body: string }, required: ['display', 'body'], additionalProperties: false }, artDirection: string, layout: string, motion: string };
export const DIRECTION_SCHEMA = { type: 'object', properties: { directions: { type: 'array', description: 'Exactly three distinct creative directions.', items: { type: 'object', properties: directionProperties, required: Object.keys(directionProperties), additionalProperties: false } } }, required: ['directions'], additionalProperties: false };
