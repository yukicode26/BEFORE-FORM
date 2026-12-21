import {requireLocalAi} from '../production/policy';
import { isModelId, type ModelId } from './models';
import { AIError, OPERATION, object, parseBrief, parseDirections, type AIProvider, type Brief, type DirectionResult, type Usage } from './protocol';
import { elements, parseProposal, type Source } from '../fieldnotes-refined/domain';
export type DirectionService = AIProvider<Brief, DirectionResult & { usage?: Usage }>;
export type ModelOption = { id: ModelId; maxInput: number; maxOutput: number; maxEstimatedUsd: number; budgetAvailable: boolean };
export type ServerStatus = { models?: ModelOption[]; ready: boolean; token: string; model: string; reason: string; usage: { estimatedUsd: number; requests: number; limitUsd: number; maxRequests: number; inputTokens?: number; outputTokens?: number; remainingUsd?: number; reserved?: number } };
export async function getServerStatus(signal: AbortSignal): Promise<ServerStatus> {
  requireLocalAi();
  const response = await fetch('/api/ai/status', { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('The local AI server is unavailable. Start npm run dev:server to prepare Live Mode.');
  const r = object(await response.json()), u = object(r.usage);
  if (typeof r.ready !== 'boolean' || typeof r.token !== 'string' || !/^[a-f\d]{64}$/.test(r.token) || typeof r.model !== 'string' || typeof r.reason !== 'string' || ![u.estimatedUsd, u.requests, u.limitUsd, u.maxRequests].every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0)) throw new Error('The local AI server returned an invalid status. Live Mode is unavailable.');
  if (r.models !== undefined && (!Array.isArray(r.models) || r.models.length !== 3 || r.models.some(v => { const m = object(v); return !isModelId(m.id) || ![m.maxInput,m.maxOutput,m.maxEstimatedUsd].every(x=>typeof x === 'number' && Number.isFinite(x) && x >= 0) || typeof m.budgetAvailable !== 'boolean'; }))) throw new Error('Invalid model configuration. Live Mode is unavailable.');
  return r as unknown as ServerStatus;
}
export function mockDirectionService(sources: Source[]): DirectionService {
  return { async propose(brief, signal) {
    parseBrief(brief);
    await new Promise<void>((resolve, reject) => { const abort = () => { clearTimeout(timer); reject(new DOMException('Cancelled', 'AbortError')); }; const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, 650); if (signal.aborted) abort(); else signal.addEventListener('abort', abort, { once: true }); });
    return parseDirections({ directions: sources.map(d => ({ name: d.name, rationale: d.rationale, ...Object.fromEntries(elements.map(k => [k, d.decisions[k].value])) })) });
  } };
}
export function liveDirectionService(status: ServerStatus, requestId: string = crypto.randomUUID(), model?: ModelId): DirectionService {
  return { async propose(brief, signal) {
    requireLocalAi();
    if (!status.ready) throw new Error('Live Mode is unavailable. Check the local server configuration.');
    let response: Response;
    try { response = await fetch('/api/ai/generate', { method: 'POST', signal: AbortSignal.any([signal, AbortSignal.timeout(65000)]), headers: { 'Content-Type': 'application/json', 'X-Before-Form-Token': status.token }, body: JSON.stringify({ operation: OPERATION, requestId, brief: parseBrief(brief), ...(model === undefined ? {} : { model }) }) }); }
    catch { throw new AIError('unavailable', 'The Live request was interrupted. It may still be billed. Check usage before trying again. Your project is unchanged.'); }
    let raw: Record<string, unknown>;
    try { raw = object(await response.json()); } catch { throw new Error('The local server returned an invalid response. Your project is unchanged.'); }
    if (!response.ok) {
      const code = raw.error && object(raw.error).code;
      const messages: Record<string, string> = {
        timeout: 'Generation timed out. It may still be billed. Check server usage before trying again.',
        authentication: 'Claude authentication failed. Check the server configuration.',
        budget: 'The local request or spending limit has been reached. Review server usage.',
        duplicate: 'This request was already submitted. No duplicate was sent.',
        input_limit: 'Shorten the brief or review the configured input limit.',
        configuration: 'Live Mode is not enabled and configured on the server.',
        provider_rate_limit: 'Claude is rate limited. Wait and review provider limits.',
        busy: 'Another request is running or unresolved. Review server usage.',
        invalid_response: 'Claude returned invalid directions. Nothing was applied.',
        incomplete: 'The answer was incomplete. Review the output token limit.',
        storage: 'Server usage storage needs attention. Live generation is blocked.',
        rate_limit: 'Wait a minute before submitting another request.',
      };
      throw new AIError(typeof code === 'string' ? code : 'unavailable', messages[String(code)] ?? 'Live generation failed. Check the local server and provider status. Your project is unchanged.');
    }
    const result = parseDirections(raw), u = object(raw.usage);
    if (raw.requestId !== requestId || raw.mode !== 'live' || typeof u.model !== 'string' || u.model !== (model ?? status.model) || !Number.isSafeInteger(u.inputTokens) || !Number.isSafeInteger(u.outputTokens) || typeof u.estimatedUsd !== 'number' || !Number.isFinite(u.estimatedUsd) || u.estimatedUsd < 0 || Number(u.inputTokens) < 0 || Number(u.outputTokens) < 0) throw new Error('The Live response could not be validated. Your project is unchanged.');
    return { ...result, usage: u as unknown as Usage };
  } };
}
export function toSources(result: DirectionResult): Source[] {
  return parseDirections(result).directions.map((d, i) => ({ id: String(i), name: d.name, rationale: d.rationale,
    decisions: parseProposal(Object.fromEntries(elements.map(k => [k, { value: d[k], source: d.name }]))) }));
}
