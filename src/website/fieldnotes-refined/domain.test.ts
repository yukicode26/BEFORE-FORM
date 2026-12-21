import { describe, expect, it, vi } from 'vitest';
import {
  approve, createSession, elements, parseProposal, regenerate, remix, restore, saveNote, setLock,
  sources, updateProject, type CreativeProvider, type Element,
} from './domain';
import { createHandoff } from './handoff';
import { createMockProvider } from './mockProvider';

const picks = (id: string) => Object.fromEntries(elements.map(k => [k, id])) as Record<Element, string>;
const instant: CreativeProvider = { propose: async () => structuredClone(sources[1].decisions) };

describe('application-enforced creative locks', () => {
  for (let mask = 0; mask < 32; mask++) {
    it(`preserves exact locked values and provenance for combination ${mask}`, async () => {
      let session = approve(createSession());
      elements.forEach((key, i) => { if (mask & (1 << i)) session = setLock(session, key, true); });
      const before = structuredClone(session);
      const result = await regenerate(session, instant, new AbortController().signal);
      const mixed = remix(session, picks('2'));
      elements.forEach((key, i) => {
        const locked = Boolean(mask & (1 << i));
        expect(result.current.decisions[key]).toEqual(locked ? before.current.decisions[key] : sources[1].decisions[key]);
        expect(mixed.current.decisions[key]).toEqual(locked ? before.current.decisions[key] : sources[2].decisions[key]);
        expect(result.current.approvals[key]).toBe(locked);
      });
      expect(session).toEqual(before);
      expect(result.history[0]).toEqual(before.history[0]);
    });
  }
  it('does not call a provider when every element is locked', async () => {
    let session = createSession();
    for (const key of elements) session = setLock(session, key, true);
    const provider = { propose: vi.fn(instant.propose) };
    expect(await regenerate(session, provider, new AbortController().signal)).toBe(session);
    expect(provider.propose).not.toHaveBeenCalled();
  });
  it('isolates state even when a provider mutates its input', async () => {
    const session = setLock(createSession(), 'palette', true);
    const original = structuredClone(session);
    const provider: CreativeProvider = { propose: async request => {
      request.decisions.palette.value[0] = '#000000';
      request.project.name = 'Corrupted';
      return sources[2].decisions;
    } };
    const next = await regenerate(session, provider, new AbortController().signal);
    expect(next.current.decisions.palette).toEqual(original.current.decisions.palette);
    expect(next.current.project).toEqual(original.current.project);
    expect(session).toEqual(original);
  });
});

describe('history, remix and approvals', () => {
  it('mixes five independently selected elements without changing any original', () => {
    const originals = structuredClone(sources);
    const start = createSession();
    const next = remix(start, { palette: '0', typography: '1', artDirection: '2', layout: '1', motion: '2' });
    expect(next.current.decisions.typography).toEqual(sources[1].decisions.typography);
    expect(next.current.decisions.artDirection).toEqual(sources[2].decisions.artDirection);
    expect(next.current.decisions.palette).toEqual(sources[0].decisions.palette);
    expect(sources).toEqual(originals);
    expect(next.history.at(-1)?.changes).toHaveLength(4);
  });
  it('records approval and restores content and locks as a new unapproved snapshot', () => {
    const start = approve(setLock(createSession(), 'palette', true));
    const original = structuredClone(start.history);
    const mixed = remix(start, picks('1'));
    expect(mixed.current.approvals.palette).toBe(true);
    expect(mixed.current.approvals.typography).toBe(false);
    const restored = restore(mixed, start.history.length);
    expect(restored.current.decisions).toEqual(start.current.decisions);
    expect(restored.current.locks).toEqual(start.current.locks);
    expect(elements.every(k => !restored.current.approvals[k])).toBe(true);
    expect(restored.history.at(-1)?.restoredFrom).toBe(start.history.length);
    expect(restored.history.slice(0, start.history.length)).toEqual(original);
    expect(restored.history.length).toBe(mixed.history.length + 1);
    const changed = setLock(restored, 'palette', false);
    changed.current.decisions.palette.value[0] = '#000000';
    expect(restored.history.at(-1)?.snapshot.decisions.palette.value[0]).toBe('#173D32');
  });
  it('retains an approval for an unchanged choice and makes no phantom remix versions', () => {
    const approved = approve(createSession(), 'palette');
    expect(remix(approved, picks('0'))).toBe(approved);
    expect(approve(approved, 'palette')).toBe(approved);
    expect(setLock(approved, 'palette', false)).toBe(approved);
  });
  it('rejects invalid selections, missing revisions and blank context', () => {
    const session = createSession();
    expect(() => remix(session, picks('missing'))).toThrow('valid source');
    expect(() => restore(session, 999)).toThrow('not available');
    expect(() => updateProject(session, { ...session.current.project, name: ' ' })).toThrow('project name');
    expect(() => updateProject(session, { ...session.current.project, answers: [] })).toThrow();
  });
  it('records feedback and context edits and clears their previous approvals', () => {
    const session = approve(createSession());
    const next = saveNote(session, 'Reduce visual noise.');
    expect(elements.every(k => !next.current.approvals[k])).toBe(true);
    expect(next.history.at(-1)?.snapshot.note).toBe('Reduce visual noise.');
    expect(saveNote(next, next.current.note)).toBe(next);
    expect(updateProject(next, next.current.project)).toBe(next);
    const context = updateProject(session, { ...session.current.project, name: 'A revised brief' });
    expect(context.current.project.name).toBe('A revised brief');
    expect(elements.every(k => !context.current.approvals[k])).toBe(true);
  });
});

describe('provider contract and failure safety', () => {
  it('rejects malformed output without mutating any saved state', async () => {
    const session = createSession();
    const before = structuredClone(session);
    for (const raw of [null, {}, { ...sources[0].decisions, palette: { source: 'bad', value: ['red'] } }, { ...sources[0].decisions, typography: { value: {}, source: '' } }]) {
      await expect(regenerate(session, { propose: async () => raw }, new AbortController().signal)).rejects.toThrow();
    }
    expect(session).toEqual(before);
  });
  it('copies and strips unknown provider fields', () => {
    const raw = { ...structuredClone(sources[0].decisions), extra: 'ignore' };
    const clean = parseProposal(raw);
    raw.palette.value[0] = '#000000';
    expect(clean.palette.value[0]).toBe('#173D32');
    expect(clean).not.toHaveProperty('extra');
  });
  it('keeps drafts intact on rejection and cancellation', async () => {
    const session = createSession();
    const before = structuredClone(session);
    await expect(regenerate(session, { propose: async () => { throw new Error('offline'); } }, new AbortController().signal)).rejects.toThrow('offline');
    const abort = new AbortController();
    abort.abort();
    await expect(regenerate(session, instant, abort.signal)).rejects.toThrow('cancelled');
    await expect(createMockProvider().propose({ project: session.current.project, decisions: session.current.decisions, feedback: '', attempt: 1 }, abort.signal)).rejects.toThrow('cancelled');
    expect(session).toEqual(before);
  });
  it('uses repeatable mock alternatives and a recoverable failure', async () => {
    vi.useFakeTimers();
    try {
      const start = createSession();
      const result = regenerate(start, createMockProvider(), new AbortController().signal);
      await vi.advanceTimersByTimeAsync(650);
      expect((await result).current.decisions).toEqual(sources[1].decisions);
      const fail = regenerate(start, createMockProvider(true), new AbortController().signal);
      const failure = expect(fail).rejects.toThrow('Simulated provider failure');
      await vi.advanceTimersByTimeAsync(650);
      await failure;
      const abort = new AbortController();
      const pending = regenerate(start, createMockProvider(), abort.signal);
      const cancelled = expect(pending).rejects.toThrow('cancelled');
      abort.abort();
      await cancelled;
    } finally { vi.useRealTimers(); }
  });
});

describe('approved developer handoff', () => {
  it('withholds unapproved creative values and tokens', () => {
    const draft = createSession();
    const handoff = createHandoff(draft);
    expect(handoff.ready).toBe(false);
    expect(handoff.text).toContain('REVIEW REQUIRED');
    expect(handoff.text).not.toContain('#173D32');
    expect(handoff.text).not.toContain('Georgia');
    const partial = createHandoff(approve(draft, 'palette'));
    expect(partial.text).toContain('#173D32');
    expect(partial.text).not.toContain('Georgia');
    expect(partial.ready).toBe(false);
  });
  it('exports exact mixed approved values, sources, requirements and history', () => {
    const mixed = remix(createSession(), { palette: '1', typography: '2', artDirection: '0', layout: '2', motion: '1' });
    const approved = approve(saveNote(mixed, 'Keep the care notes clear.'));
    const handoff = createHandoff(approved);
    expect(handoff.ready).toBe(true);
    for (const value of ['#182442', 'Trebuchet MS', sources[0].decisions.artDirection.value, sources[2].decisions.layout.value, sources[1].decisions.motion.value, 'Keep the care notes clear.', '320, 375, 768, 1024 and 1440px', 'server-side provider adapter', 'Approval record', 'production approval']) expect(handoff.text).toContain(value);
    expect(createHandoff(restore(approved, 1)).ready).toBe(false);
  });
});
