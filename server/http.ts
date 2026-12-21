import { parseRefinementRequest, parseRefinementResult } from '../src/website/ai/refinementProtocol.ts';
import { createServer, type IncomingMessage } from 'node:http';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { AIError, MAX_BODY_BYTES, parseDirections, parseRequest } from '../src/website/ai/protocol.ts';
import { createClaudeProvider, createClaudeRefinementProvider, type RefinementProvider, ClaudeResponseError, safeError, type DirectionProvider } from './provider.ts';
import { forModel, estimateUsd, type Config } from './config.ts';
import { MODELS, type ModelId } from '../src/website/ai/models.ts';
import type { Ledger } from './ledger.ts';
export function createApp(config: Config, ledger: Ledger, providerFactory = (onMessage: () => void, requestConfig: Config = config): DirectionProvider => createClaudeProvider(requestConfig, undefined, onMessage), refinementFactory = (onMessage: () => void, requestConfig: Config): RefinementProvider => createClaudeRefinementProvider(requestConfig, undefined, onMessage)) {
  const token = randomBytes(32).toString('hex');
  const allowedOrigins = new Set(['http://127.0.0.1:5174', 'http://localhost:5174', `http://127.0.0.1:${config.port}`]);
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
    function send(status: number, value: unknown) { if (!res.destroyed) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)); } }
    let reserved = false, messageStarted = false, requestId = '';
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); if (!req.complete) req.destroy(); }, config.timeoutMs);
    res.on('close', () => { if (!res.writableEnded) controller.abort(); });
    try {
      // Loopback binding plus strict Host/Origin checks blocks remote access and DNS rebinding.
      if (![`127.0.0.1:${config.port}`, `localhost:${config.port}`, '127.0.0.1:5174', 'localhost:5174'].includes(req.headers.host ?? '') || (req.headers.origin && !allowedOrigins.has(req.headers.origin)) || req.headers['sec-fetch-site'] === 'cross-site') throw new AIError('forbidden', 'This endpoint is available only from the local BEFORE FORM workspace.', 403);
      if (req.method === 'GET' && req.url === '/api/ai/status') {
        const usage = ledger.summary();
        const models = (Object.keys(MODELS) as ModelId[]).map(id => { const c = forModel(config, id); const maximum = estimateUsd(id, c.maxInput, c.maxOutput); return { id, ...MODELS[id], maxInput: c.maxInput, maxOutput: c.maxOutput, maxEstimatedUsd: maximum, budgetAvailable: usage.requests < usage.maxRequests && maximum <= usage.remainingUsd }; });
        send(200, { models, ready: config.ready, mode: 'mock', model: config.model, token, usage: ledger.summary(), reason: config.ready ? 'Live generation is available only after you select Live and click Generate.' : 'Live is disabled or the server API key is not configured.' }); return;
      }
      if (req.method !== 'POST' || req.url !== '/api/ai/generate') throw new AIError('not_found', 'Unknown AI operation.', 404);
      const credential = req.headers['x-before-form-token'];
      if (typeof credential !== 'string' || !/^[a-f0-9]{64}$/.test(credential) || !timingSafeEqual(Buffer.from(credential), Buffer.from(token))) throw new AIError('forbidden', 'Refresh the local connection before generating.', 403);
      if (!config.ready) throw new AIError('configuration', 'Live generation is not enabled and configured on the local server.', 503);
      if (req.headers['content-type'] !== 'application/json') throw new AIError('content_type', 'Send a JSON request.', 415);
      const raw = await body(req);
      const request = raw && typeof raw === 'object' && 'operation' in raw && raw.operation === 'refine-direction' ? parseRefinementRequest(raw) : parseRequest(raw); requestId = request.requestId;
      const requestConfig = forModel(config, request.model ?? config.model);
      ledger.reserve(requestId, createHash('sha256').update(JSON.stringify(request)).digest('hex'), Date.now(), requestConfig.model); reserved = true;
      const onMessage = () => { messageStarted = true; };
      const result = request.operation === 'refine-direction' ? await refinementFactory(onMessage, requestConfig).propose(request, controller.signal) : await providerFactory(onMessage, requestConfig).propose(request.brief, controller.signal);
      const rawUsage = result.usage;
      if (rawUsage.model !== requestConfig.model || !Number.isSafeInteger(rawUsage.inputTokens) || !Number.isSafeInteger(rawUsage.outputTokens) || rawUsage.inputTokens < 0 || rawUsage.outputTokens < 0 || rawUsage.inputTokens > requestConfig.maxInput || rawUsage.outputTokens > requestConfig.maxOutput) throw new AIError('usage', 'Unexpected provider usage. The maximum reservation is retained for review.', 502);
      const usage = { model: requestConfig.model, inputTokens: rawUsage.inputTokens, outputTokens: rawUsage.outputTokens, estimatedUsd: estimateUsd(requestConfig.model, rawUsage.inputTokens, rawUsage.outputTokens) };
      // Validate at the HTTP boundary before marking any provider's result as successful.
      let directions;
      try { directions = request.operation === 'refine-direction' ? parseRefinementResult(result.result, request.requested) : parseDirections(result.result); }
      catch { throw new ClaudeResponseError('invalid_response', 'The provider returned invalid directions. Nothing was applied.', usage); }
      ledger.finish(requestId, 'success', usage); reserved = false;
      send(200, { ...directions, requestId, mode: 'live', usage });
    } catch (error) {
      let safe = safeError(error);
      if (reserved) { try { ledger.finish(requestId, 'failed', error instanceof ClaudeResponseError ? error.usage : undefined, !messageStarted); } catch (e) { safe = safeError(e); } }
      send(safe.status, { error: { code: safe.code, message: safe.message } });
    } finally { clearTimeout(timer); }
  });
}
async function body(req: IncomingMessage) {
  if (Number(req.headers['content-length'] ?? 0) > MAX_BODY_BYTES) throw new AIError('size', 'Shorten the brief. Requests must be smaller than 24 KB.', 413);
  const chunks: Buffer[] = []; let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > MAX_BODY_BYTES) throw new AIError('size', 'Shorten the brief. Requests must be smaller than 24 KB.', 413);
    chunks.push(Buffer.from(chunk));
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown; }
  catch { throw new AIError('json', 'The request is not valid JSON.', 400); }
}
