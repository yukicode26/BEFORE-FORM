import { request as httpRequest } from 'node:http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Anthropic from '@anthropic-ai/sdk';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readConfig, estimateUsd } from '../../../server/config';
import { Ledger, FileLedger, type LedgerStorage } from '../../../server/ledger';
import { createClaudeProvider, ClaudeResponseError, safeError } from '../../../server/provider';
import { createApp } from '../../../server/http';
import { createSession, sources } from '../fieldnotes-refined/domain';
import { mockDirectionService } from './service';
import { parseDirections, parseRequest } from './protocol';
const brief = createSession().current.project;
const data = { directions: sources.map(d => ({ name: d.name, rationale: d.rationale, palette: d.decisions.palette.value, typography: d.decisions.typography.value, artDirection: d.decisions.artDirection.value, layout: d.decisions.layout.value, motion: d.decisions.motion.value })) };
function memory(raw: string | null = null): LedgerStorage { let value = raw; return { read: () => value, write: s => { value = s; } }; }
const config = () => readConfig({ BEFORE_FORM_LIVE_ENABLED: 'true', ANTHROPIC_API_KEY: 'test-server-secret', BEFORE_FORM_MAX_REQUESTS: '5' });
afterEach(() => vi.restoreAllMocks());
describe('server configuration and schemas', () => {
  it('requires explicit enablement and configuration; rejects unverified settings', () => {
    expect(readConfig({}).ready).toBe(false);
    expect(readConfig({ ANTHROPIC_API_KEY: 'secret' }).ready).toBe(false);
    expect(readConfig({ BEFORE_FORM_LIVE_ENABLED: 'true' }).ready).toBe(false);
    expect(readConfig({ BEFORE_FORM_LIVE_ENABLED: 'true', ANTHROPIC_API_KEY: 'placeholder-only' }).ready).toBe(false);
    expect(() => readConfig({ BEFORE_FORM_MODEL: 'unknown' })).toThrow();
    expect(() => readConfig({ BEFORE_FORM_BUDGET_USD: 'NaN' })).toThrow();
    expect(() => readConfig({ BEFORE_FORM_MAX_INPUT_TOKENS: '0' })).toThrow();
    expect(estimateUsd('claude-haiku-5-5', 8192, 4096)).toBeCloseTo(.0028672);
  });
  it('validates exactly three distinct complete directions and bounded requests', () => {
    expect(parseDirections(data).directions).toHaveLength(3);
    for (const bad of [null, {}, { directions: [] }, { directions: [data.directions[0], data.directions[0], data.directions[0]] }, { directions: data.directions.map(d => ({ ...d, palette: ['red'] })) }, { directions: data.directions.map(d => ({ ...d, motion: '' })) }]) expect(() => parseDirections(bad)).toThrow();
    expect(parseRequest({ operation: 'generate-directions', requestId: crypto.randomUUID(), brief }).brief).toEqual(brief);
    expect(() => parseRequest({ operation: 'anything', requestId: crypto.randomUUID(), brief })).toThrow();
    expect(() => parseRequest({ operation: 'generate-directions', requestId: crypto.randomUUID(), brief, model: 'untrusted' })).toThrow();
    expect(() => parseRequest({ operation: 'generate-directions', requestId: crypto.randomUUID(), brief: { ...brief, answers: ['a'] } })).toThrow();
  });
});
describe('durable budget and concurrency', () => {
  it('reserves before work, blocks concurrent and duplicate work, persists through restart', () => {
    const storage = memory(), ledger = new Ledger(storage, config());
    ledger.reserve('a', 'hash');
    expect(() => ledger.reserve('b', 'hash')).toThrow(/Another request/);
    expect(() => ledger.reserve('a', 'hash')).toThrow(/already/);
    ledger.finish('a', 'success', { inputTokens: 100, outputTokens: 200 });
    expect(new Ledger(storage, config()).summary()).toMatchObject({ requests: 1, estimatedUsd: .00011 });
    ledger.reserve('b', 'hash'); ledger.finish('b', 'failed');
    expect(ledger.summary().estimatedUsd).toBeGreaterThan(.002);
  });
  it('fails closed for request, spending and rate limits and unresolved reservations', () => {
    const c = config(); c.budgetUsd = .001;
    expect(() => new Ledger(memory(), c).reserve('a', '')).toThrow(/limit/);
    c.budgetUsd = .05; c.maxRequests = 1;
    const l = new Ledger(memory(), c); l.reserve('a', ''); l.finish('a', 'failed', undefined, true);
    expect(l.summary().estimatedUsd).toBe(0); expect(() => l.reserve('b', '')).toThrow(/limit/);
    c.maxRequests = 5; c.requestsPerMinute = 1;
    const rate = new Ledger(memory(), c); rate.reserve('a', '', 100); rate.finish('a', 'failed', undefined, true);
    expect(() => rate.reserve('b', '', 200)).toThrow(/Wait a minute/);
    const store = memory(), unresolved = new Ledger(store, c); unresolved.reserve('a', '');
    expect(() => new Ledger(store, c).reserve('b', '')).toThrow(/unresolved/);
  });
  it('preserves corrupt ledgers and refuses further calls after disk failures', () => {
    expect(() => new Ledger(memory('{broken'), config())).toThrow();
    expect(() => new Ledger(memory('{"version":2,"entries":[]}'), config())).toThrow();
    const disk = memory(); vi.spyOn(disk, 'write').mockImplementation(() => { throw new Error('disk'); });
    const l = new Ledger(disk, config()); expect(() => l.reserve('a', '')).toThrow(/saved/); expect(() => l.reserve('b', '')).toThrow(/storage/);
  });
  it('writes restricted local files and excludes a second process', () => {
    const dir = mkdtempSync(join(tmpdir(), 'bf-ledger-'));
    try { const file = new FileLedger(join(dir, 'usage.json')); expect(() => new FileLedger(join(dir, 'usage.json'))).toThrow(); const l = new Ledger(file, config()); l.reserve('a', 'hash'); file.close(); const reopened = new FileLedger(join(dir, 'usage.json')); expect(new Ledger(reopened, config()).summary().requests).toBe(1); reopened.close(); writeFileSync(join(dir, 'usage.json'), '{bad'); const corrupt = new FileLedger(join(dir, 'usage.json')); expect(() => new Ledger(corrupt, config())).toThrow(); corrupt.close(); } finally { rmSync(dir, { recursive: true }); }
  });
});
function sdkWith(message: unknown, count = 100) {
  const requests: { path: string; body: Record<string, unknown> }[] = [];
  const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const path = String(url); requests.push({ path, body: JSON.parse(String(init?.body)) });
    return new Response(JSON.stringify(path.endsWith('count_tokens') ? { input_tokens: count } : message), { headers: { 'content-type': 'application/json' } });
  });
  return { sdk: new Anthropic({ apiKey: 'test-only', maxRetries: 0, fetch: fetcher }), requests, fetcher };
}
function message(overrides = {}) { return { id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', content: [{ type: 'text', text: JSON.stringify(data) }], stop_reason: 'end_turn', usage: { input_tokens: 100, output_tokens: 200 }, ...overrides }; }
describe('official SDK Claude adapter with mocked transport', () => {
  it('uses structured output and one paid operation after token preflight', async () => {
    const { sdk, requests } = sdkWith(message()); const sent = vi.fn();
    const response = await createClaudeProvider(config(), sdk, sent).propose(brief, new AbortController().signal);
    expect(response.result).toEqual(data); expect(response.usage.estimatedUsd).toBe(.00011); expect(sent).toHaveBeenCalledTimes(1);
    expect(requests).toHaveLength(2); expect(requests[1].body).toMatchObject({ max_tokens: 4096, service_tier: 'standard_only', output_config: { format: { type: 'json_schema' } } });
    expect(JSON.stringify(requests)).not.toContain('test-server-secret');
    expect(JSON.stringify(requests[1].body.output_config)).not.toContain('maxItems');
  });
  it('rejects excess input before message creation', async () => {
    const { sdk, requests } = sdkWith(message(), 9000);
    await expect(createClaudeProvider(config(), sdk).propose(brief, new AbortController().signal)).rejects.toThrow(/too long/); expect(requests).toHaveLength(1);
  });
  it.each([message({ stop_reason: 'max_tokens' }), message({ stop_reason: 'refusal' }), message({ content: [{ type: 'text', text: '{}' }] }), message({ usage: { input_tokens: 999999, output_tokens: 1 } }), message({ usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 1 } })])('rejects unsafe or incomplete provider output', async m => {
    await expect(createClaudeProvider(config(), sdkWith(m).sdk).propose(brief, new AbortController().signal)).rejects.toThrow();
  });
  it.each([[{ status: 401, message: 'secret' }, 'authentication'], [{ status: 403 }, 'authentication'], [{ status: 429 }, 'provider_rate_limit'], [{ name: 'APIConnectionTimeoutError' }, 'timeout'], [{ name: 'APIUserAbortError' }, 'timeout'], [new Error('secret'), 'unavailable']])('sanitizes provider errors', (error, code) => { expect(safeError(error).code).toBe(code); expect(safeError(error).message).not.toContain('secret'); });
  it('mock provider remains deterministic without network', async () => { vi.useFakeTimers(); const result = mockDirectionService(sources).propose(brief, new AbortController().signal); await vi.advanceTimersByTimeAsync(700); expect(await result).toEqual(data); vi.useRealTimers(); });
});
async function localFetch(url: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}): Promise<Response> {
  return new Promise((resolve, reject) => {
    const request = httpRequest(url, { method: options.method, headers: options.headers }, response => {
      const chunks: Buffer[] = [];
      response.on('data', chunk => chunks.push(Buffer.from(chunk)));
      response.on('end', () => resolve(new Response(Buffer.concat(chunks), { status: response.statusCode })));
    });
    request.on('error', reject); request.end(options.body);
  });
}
describe('localhost HTTP boundary', () => {
  async function withServer(run: (url: string, status: { token: string }, c: ReturnType<typeof config>, calls: ReturnType<typeof vi.fn>) => Promise<void>, ready = true, failure?: unknown) {
    const c = config(); c.ready = ready; c.port = 8787;
    const calls = vi.fn(async () => { if (failure) throw failure; return { result: data, usage: { model: c.model, inputTokens: 100, outputTokens: 200, estimatedUsd: .00011 } }; });
    const server = createApp(c, new Ledger(memory(), c), onMessage => ({ propose: async () => { onMessage(); return calls(); } }));
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const address = server.address(); if (!address || typeof address === 'string') throw new Error('no address'); const url = `http://127.0.0.1:${address.port}`;
    try { const response = await localFetch(`${url}/api/ai/status`, { headers: { host: '127.0.0.1:8787' } }); const status = await response.json() as { token: string }; await run(url, status, c, calls); }
    finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
  }
  it('rejects foreign hosts/origins, missing credentials and invalid requests without calling Claude', async () => withServer(async (url, status, _c, calls) => {
    expect((await localFetch(`${url}/api/ai/status`, { headers: { host: 'evil.test' } })).status).toBe(403);
    expect((await localFetch(`${url}/api/ai/status`, { headers: { host: '127.0.0.1:8787', origin: 'https://evil.test' } })).status).toBe(403);
    const headers = { host: '127.0.0.1:8787', 'content-type': 'application/json' };
    expect((await localFetch(`${url}/api/ai/generate`, { method: 'POST', headers, body: '{}' })).status).toBe(403);
    const auth = { ...headers, 'x-before-form-token': status.token };
    expect((await localFetch(`${url}/api/ai/generate`, { method: 'POST', headers: auth, body: '{bad' })).status).toBe(400);
    expect((await localFetch(`${url}/api/ai/generate`, { method: 'POST', headers: auth, body: 'a'.repeat(24001) })).status).toBe(413);
    expect(calls).not.toHaveBeenCalled();
  }));
  it('returns validated proposals and usage, blocks duplicate billing and sends no server secrets', async () => withServer(async (url, status, _c, calls) => {
    const request = { operation: 'generate-directions', requestId: crypto.randomUUID(), brief };
    const options = { method: 'POST', headers: { host: '127.0.0.1:8787', 'content-type': 'application/json', 'x-before-form-token': status.token }, body: JSON.stringify(request) };
    const response = await localFetch(`${url}/api/ai/generate`, options); expect(response.status).toBe(200); const text = await response.text(); expect(text).not.toContain('test-server-secret'); expect(parseDirections(JSON.parse(text))).toEqual(data);
    expect((await localFetch(`${url}/api/ai/generate`, options)).status).toBe(409); expect(calls).toHaveBeenCalledTimes(1);
  }));
  it.each([[{ status: 401, message: 'test-secret' }, 502], [{ status: 429 }, 429], [{ name: 'APIConnectionTimeoutError' }, 504], [new Error('test-secret'), 503]])('maps live failures without exposing upstream details or retrying', async (failure, expected) => withServer(async (url, status, _c, calls) => {
    const response = await localFetch(`${url}/api/ai/generate`, { method: 'POST', headers: { host: '127.0.0.1:8787', 'content-type': 'application/json', 'x-before-form-token': status.token }, body: JSON.stringify({ operation: 'generate-directions', requestId: crypto.randomUUID(), brief }) });
    expect(response.status).toBe(expected); expect(await response.text()).not.toContain('test-secret'); expect(calls).toHaveBeenCalledTimes(1);
  }, true, failure));
  it('blocks all live work when configuration is disabled', async () => withServer(async (url, status, _c, calls) => {
    const response = await localFetch(`${url}/api/ai/generate`, { method: 'POST', headers: { host: '127.0.0.1:8787', 'x-before-form-token': status.token } }); expect(response.status).toBe(503); expect(calls).not.toHaveBeenCalled();
  }, false));
});
it('official client disables automatic retries even on upstream service failure', async () => {
  const fetcher = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'test-only-private-detail' } }), { status: 529, headers: { 'content-type': 'application/json' } }));
  vi.stubGlobal('fetch', fetcher);
  try { await expect(createClaudeProvider(config()).propose(brief, new AbortController().signal)).rejects.toThrow(); expect(fetcher).toHaveBeenCalledTimes(1); expect(String(fetcher.mock.calls[0][0])).toBe('https://api.anthropic.com/v1/messages/count_tokens'); }
  finally { vi.unstubAllGlobals(); }
});

it('preserves observed usage even when Claude output is invalid or incomplete', async () => {
  for (const m of [message({ stop_reason: 'max_tokens' }), message({ content: [{ type: 'text', text: 'bad json' }] })]) {
    try { await createClaudeProvider(config(), sdkWith(m).sdk).propose(brief, new AbortController().signal); throw new Error('Expected invalid output'); }
    catch (error) { expect(error).toBeInstanceOf(ClaudeResponseError); expect((error as ClaudeResponseError).usage).toMatchObject({ inputTokens: 100, outputTokens: 200, estimatedUsd: .00011 }); }
  }
});
it.each(['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'])('validates model selection without client token/model overrides: %s', model=>{
  expect(parseRequest({operation:'generate-directions',requestId:crypto.randomUUID(),brief,model}).model).toBe(model);
  expect(()=>parseRequest({operation:'generate-directions',requestId:crypto.randomUUID(),brief,model,max_tokens:999999})).toThrow();
});
it('settles usage against the reserved model, and rejects Opus beyond the unchanged budget before provider work',()=>{
  const c=config(),l=new Ledger(memory(),c);expect(()=>l.reserve('opus','',Date.now(),'claude-opus-5-5')).toThrow(/limit/);expect(l.summary().requests).toBe(0);
  c.budgetUsd=.1;const ledger=new Ledger(memory(),c);ledger.reserve('sonnet','',Date.now(),'claude-sonnet-5-5');ledger.finish('sonnet','success',{inputTokens:100,outputTokens:200});expect(ledger.summary()).toMatchObject({estimatedUsd:.0022,inputTokens:100,outputTokens:200});
});
it('routes selected models to the provider without silently switching or exceeding budget',async()=>{
  const c=config();c.budgetUsd=.1;const calls:string[]=[];const ledger=new Ledger(memory(),c);
  const server=createApp(c,ledger,(onMessage,selected=c)=>({propose:async()=>{calls.push(selected.model);onMessage();return {result:data,usage:{model:selected.model,inputTokens:100,outputTokens:200,estimatedUsd:estimateUsd(selected.model,100,200)}};}}));
  await new Promise<void>((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});const address=server.address();if(!address||typeof address==='string')throw new Error('no address');const url=`http://127.0.0.1:${address.port}`;
  try{
    const status=await(await localFetch(`${url}/api/ai/status`,{headers:{host:'127.0.0.1:8787'}})).json();expect(status.models.map((m:{id:string})=>m.id)).toEqual(['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5']);
    const post=(model:string)=>localFetch(`${url}/api/ai/generate`,{method:'POST',headers:{host:'127.0.0.1:8787','content-type':'application/json','x-before-form-token':status.token},body:JSON.stringify({operation:'generate-directions',requestId:crypto.randomUUID(),brief,model})});
    expect((await post('unknown')).status).toBe(400);expect((await post('claude-opus-5-5')).status).toBe(429);expect(calls).toEqual([]);
    const response=await post('claude-sonnet-5-5');expect(response.status).toBe(200);expect((await response.json()).usage.model).toBe('claude-sonnet-5-5');expect(calls).toEqual(['claude-sonnet-5-5']);
  }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
it('rejects unexpected provider model identities instead of silently switching',async()=>{
  await expect(createClaudeProvider(config(),sdkWith(message({model:'claude-sonnet-5-5'})).sdk).propose(brief,new AbortController().signal)).rejects.toThrow(/unexpected model/);
});
