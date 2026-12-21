import {requireLocalAi} from '../production/policy';
import { AIError, object, type Usage } from './protocol';
import type { ServerStatus } from './service';
import type { RefinementService } from './refinement';
import { parseRefinementRequest, parseRefinementResult } from './refinementProtocol';
export function liveRefinementService(status: ServerStatus): RefinementService {
  return { async propose(raw, signal) {
    requireLocalAi();
    const request = parseRefinementRequest(raw);
    if (!status.ready) throw new AIError('configuration','Live is disabled on the local server.');
    let response: Response;
    try { response = await fetch('/api/ai/generate',{method:'POST',signal:AbortSignal.any([signal,AbortSignal.timeout(65000)]),headers:{'Content-Type':'application/json','X-Before-Form-Token':status.token},body:JSON.stringify(request)}); }
    catch { throw new AIError('unavailable','Live refinement was interrupted. It may still be billed. Check usage before another request.'); }
    let rawResponse: Record<string,unknown>;
    try { rawResponse=object(await response.json()); } catch { throw new AIError('invalid_response','The server response was invalid. No changes applied.'); }
    if (!response.ok) {
      const code=rawResponse.error && object(rawResponse.error).code;
      const messages:Record<string,string>={budget:'The existing request or spending limit has been reached.',duplicate:'Duplicate request blocked. No second request was sent.',authentication:'Claude authentication failed. Check server configuration.',timeout:'Timed out or cancelled. It may still be billed.',provider_rate_limit:'Claude is rate limited. Wait and check provider limits.',configuration:'Live is disabled or not configured.',invalid_response:'Claude returned invalid changes. Nothing was applied.',incomplete:'Claude returned an incomplete response. Nothing was applied.',busy:'Another request is running or unresolved.',input_limit:'Shorten the creative context before trying again.'};
      throw new AIError(typeof code==='string'?code:'unavailable',messages[String(code)]??'Live refinement failed. Check the local server. No changes applied.');
    }
    const u=object(rawResponse.usage);
    if(rawResponse.requestId!==request.requestId || rawResponse.mode!=='live' || u.model!==request.model || ![u.inputTokens,u.outputTokens].every(v=>Number.isSafeInteger(v)&&Number(v)>=0) || typeof u.estimatedUsd!=='number' || !Number.isFinite(u.estimatedUsd) || u.estimatedUsd<0) throw new AIError('invalid_response','Unexpected refinement metadata. Nothing was applied.');
    // The envelope is validated independently; no extra creative fields enter the patch parser.
    if(Object.keys(rawResponse).some(k=>!['changes','rationale','requestId','mode','usage'].includes(k))) throw new AIError('invalid_response','Unexpected refinement fields. Nothing was applied.');
    return {...parseRefinementResult({changes:rawResponse.changes,rationale:rawResponse.rationale},request.requested),usage:{model:request.model,inputTokens:Number(u.inputTokens),outputTokens:Number(u.outputTokens),estimatedUsd:u.estimatedUsd} as Usage};
  } };
}
