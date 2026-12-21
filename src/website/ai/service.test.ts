import { afterEach, expect, it, vi } from 'vitest';
import { getServerStatus, liveDirectionService, mockDirectionService, toSources, type ServerStatus } from './service';
import { createSession, elements, setLock, sources } from '../fieldnotes-refined/domain';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
import { parseBackup } from '../application/schema';
const status: ServerStatus = { ready: true, token: 'a'.repeat(64), model: 'claude-haiku-5-5', reason: 'Ready', usage: { estimatedUsd: 0, requests: 0, limitUsd: .05, maxRequests: 1 } };
const brief = createSession().current.project;
const result = { directions: sources.map(d => ({ name: d.name, rationale: d.rationale, ...Object.fromEntries(elements.map(k => [k, d.decisions[k].value])) })) };
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
it('does no network work when the provider is constructed', () => { const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher); liveDirectionService(status); mockDirectionService(sources); expect(fetcher).not.toHaveBeenCalled(); });
it('validates server status and fails closed for offline or invalid status', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(status)))); expect(await getServerStatus(new AbortController().signal)).toEqual(status);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}'))); await expect(getServerStatus(new AbortController().signal)).rejects.toThrow();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 }))); await expect(getServerStatus(new AbortController().signal)).rejects.toThrow(/unavailable/);
});
it('validates live replies and submits a bounded operation with a reusable request identity', async () => {
  const id = crypto.randomUUID(), fetcher = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ ...result, requestId: id, mode: 'live', usage: { model: status.model, inputTokens: 1, outputTokens: 2, estimatedUsd: .0000011 } })));
  vi.stubGlobal('fetch', fetcher); const response = await liveDirectionService(status, id).propose(brief, new AbortController().signal);
  expect(toSources(response)).toEqual(sources); const options = fetcher.mock.calls[0][1]; expect(JSON.parse(options.body)).toEqual({ operation: 'generate-directions', requestId: id, brief });
  expect(options.headers['X-Before-Form-Token']).toBe(status.token); expect(JSON.stringify(options)).not.toContain('ANTHROPIC_API_KEY');
});
it.each(['budget', 'timeout', 'authentication', 'invalid_response', 'configuration', 'provider_rate_limit', 'storage', 'duplicate', 'incomplete', 'busy', 'input_limit', 'rate_limit', 'unknown'])('never silently falls back or retries a failed Live request: %s', async code => {
  const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { code, message: 'server-secret' } }), { status: 503 })); vi.stubGlobal('fetch', fetcher);
  await expect(liveDirectionService(status).propose(brief, new AbortController().signal)).rejects.not.toThrow('server-secret'); expect(fetcher).toHaveBeenCalledTimes(1);
});
it('handles network failure, unconfigured Live and invalid usage without a mock fallback', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('private-network-detail'))); await expect(liveDirectionService(status).propose(brief, new AbortController().signal)).rejects.toThrow(/interrupted/);
  await expect(liveDirectionService({ ...status, ready: false }).propose(brief, new AbortController().signal)).rejects.toThrow(/unavailable/);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...result, requestId: 'wrong', mode: 'live', usage: {} })))); await expect(liveDirectionService(status).propose(brief, new AbortController().signal)).rejects.toThrow(/validated/);
});
it('supports mock cancellation', async () => { const controller = new AbortController(); controller.abort(); await expect(mockDirectionService(sources).propose(brief, controller.signal)).rejects.toThrow(/Cancelled/); });
it('saves proposals as independent validated copies with locks and original decisions intact after reload', async () => {
  const adapter = new MemoryStorageAdapter(), store = new ProjectStore(adapter); await store.load(); const id = store.create('AFTER HOURS', true);
  const original = store.getSnapshot().library.projects[0]; store.updateCreative(id, setLock(original.session, 'palette', true), original.editor);
  const before = structuredClone(store.getSnapshot().library.projects[0]);
  const candidates = toSources(result as Parameters<typeof toSources>[0]); candidates[0].name = 'New concept';
  const newId = store.saveDirectionDraft(before, candidates); await store.settled();
  const restored = new ProjectStore(adapter); await restored.load(); const projects = restored.getSnapshot().library.projects;
  expect(projects.find(p => p.id === id)).toEqual(before);
  const copy = projects.find(p => p.id === newId)!; expect(copy.directions[0].name).toBe('New concept'); expect(copy.session.current.decisions).toEqual(before.session.current.decisions); expect(copy.session.current.locks.palette).toBe(true); expect(copy.session.history.length).toBeGreaterThan(before.session.history.length); expect(parseBackup(restored.export(newId))).toEqual(copy);
  expect(() => store.saveDirectionDraft(before, [])).toThrow(); expect(store.getSnapshot().library.projects).toHaveLength(2);
});
it('sends an explicit selected model and rejects a response from another model',async()=>{
  const id=crypto.randomUUID(),model='claude-sonnet-5-5';
  const fetcher=vi.fn().mockImplementation(async()=>new Response(JSON.stringify({...result,requestId:id,mode:'live',usage:{model,inputTokens:100,outputTokens:200,estimatedUsd:.0022}})));vi.stubGlobal('fetch',fetcher);
  await liveDirectionService(status,id,model).propose(brief,new AbortController().signal);expect(JSON.parse(fetcher.mock.calls[0][1].body).model).toBe(model);
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({...result,requestId:id,mode:'live',usage:{model:'claude-haiku-5-5',inputTokens:100,outputTokens:200,estimatedUsd:.00011}}))));await expect(liveDirectionService(status,id,model).propose(brief,new AbortController().signal)).rejects.toThrow(/validated/);
});
