import { describe, expect, it } from 'vitest';
import { remixFixture } from './remix.fixtures';
import { remixComparison, remixSources, savedRemixSources } from './remixSources';
import { ProjectStore } from './store';
import { MemoryStorageAdapter } from './storage';
import { backupProject } from './model';
import { parseBackup, parseSavedProject } from './schema';
import { approve, elements, remix, restore, setLock, type Element } from '../fieldnotes-refined/domain';
import { createDeveloperHandoff, renderHandoff } from '../handoff/bundle';

const picks = () => ({ palette: 'saved:0:0', typography: 'saved:0:0', artDirection: 'saved:0:0', layout: 'saved:0:0', motion: 'saved:0:1' });
const bundle = (p: ReturnType<typeof remixFixture>) => createDeveloperHandoff(p.session, { projectId: p.id, generationData: p.generationData });
describe('saved proposal sources in manual Remix', () => {
  it('exposes saved names separately from colliding legacy IDs and preserves pending picks', () => {
    const p = remixFixture(), before = structuredClone(p);
    expect(remixSources(p).slice(0, 3).map(s => s.name)).toEqual(['Fracture Press', 'Liquid Drafts', 'Keystroke Archive']);
    expect(new Set(remixSources(p).map(s => s.id)).size).toBe(6);
    expect(remixComparison(p)).toMatchObject({ left: 'saved:0:0', right: 'saved:0:1', selections: p.editor.selections });
    expect(p).toEqual(before);
  });
  it('keeps all successful sets independently addressable across newer successes and failed attempts', () => {
    const p = remixFixture(), record = p.generationData!.records[0];
    p.generationData!.records.push({ ...structuredClone(record), id: 'failed', status: 'failed', directions: [], usage: null });
    p.generationData!.records.push({ ...structuredClone(record), id: 'newer' });
    const available = remixSources(p);
    expect(available[0].id).toBe('saved:2:0');expect(savedRemixSources(p)).toHaveLength(6);
    expect(available.find(s => s.id === 'saved:0:1')?.decisions).toEqual(record.directions[1].decisions);
    expect(new Set(available.map(s => s.id)).size).toBe(9);
    expect(() => remix(p.session, { ...picks(), motion: 'saved:1:1' }, available)).toThrow('valid source');
  });
  it('persists four-plus-one Remix, exact decisions, per-element Live provenance and both exports through reload and restoration', async () => {
    const adapter = new MemoryStorageAdapter(), store = new ProjectStore(adapter);await store.load();
    const id = store.import(backupProject(remixFixture())), otherId = store.create('Preserve this project', true);
    const p = store.getSnapshot().library.projects.find(p => p.id === id)!, original = structuredClone(p), other = structuredClone(store.getSnapshot().library.projects.find(p => p.id === otherId));
    const editor = { ...p.editor, left: 'saved:0:0', right: 'saved:0:1', selections: picks() };
    store.updateCreative(id, p.session, editor);await store.settled();await store.reload();
    const pending = store.getSnapshot().library.projects.find(p => p.id === id)!;
    expect(pending.editor).toEqual(editor);expect(pending.session).toEqual(original.session);
    const mixed = remix(pending.session, pending.editor.selections, remixSources(pending));
    store.updateCreative(id, mixed, editor);await store.settled();await store.reload();
    let saved = store.getSnapshot().library.projects.find(p => p.id === id)!;
    expect(saved.session.history.at(-1)?.kind).toBe('remix');expect(saved.session.current.approvals).toEqual(original.session.current.approvals);
    const directions = original.generationData!.records[0].directions;
    for (const k of elements) expect(saved.session.current.decisions[k]).toEqual(directions[k === 'motion' ? 1 : 0].decisions[k]);
    expect(saved.generationData!.records).toEqual(original.generationData!.records);
    expect(saved.directions).toEqual(original.directions);expect(saved.session.current.project).toEqual(original.session.current.project);
    expect(saved.generationData!.applications.map(a => a.elements)).toEqual([['palette', 'typography', 'artDirection', 'layout'], ['motion']]);
    store.updateCreative(id, approve(saved.session), saved.editor);await store.settled();await store.reload();
    saved = store.getSnapshot().library.projects.find(p => p.id === id)!;
    const contract = bundle(saved), output = renderHandoff(contract);
    expect(contract.readiness.ready).toBe(true);expect(JSON.parse(output.json)).toEqual(contract);
    for (const k of elements) {
      const decision = contract.decisions.find(d => d.element === k)!;
      expect(decision.source).toBe(k === 'motion' ? 'Liquid Drafts' : 'Fracture Press');
      expect(decision.provenance).toMatchObject({ kind: 'generation', mode: 'live', model: 'claude-haiku-5-5', requestId: original.generationData!.records[0].id, appliedRevision: mixed.history.length });
      expect(decision.provenance?.directionId).toBe(k === 'motion' ? '1' : '0');
      expect(output.markdown).toContain(typeof decision.value === 'string' ? decision.value : decision.source!);
    }
    expect(output.markdown).not.toContain('Quiet Growth');expect(output.json).not.toContain('AFTER HOURS');
    expect(output.markdown).toContain('Generation request: "synthetic-unwritten-generation"');
    store.recordDeveloperHandoff(id, contract);await store.settled();await store.reload();
    const exported = parseBackup(store.export(id));expect(exported.handoffs).toHaveLength(1);expect(exported.editor).toEqual(editor);
    store.updateCreative(id, restore(exported.session, 1), editor);await store.settled();await store.reload();
    const restored = store.getSnapshot().library.projects.find(p => p.id === id)!;
    expect(restored.session.current.decisions).toEqual(original.session.current.decisions);
    expect(restored.handoffs).toEqual(exported.handoffs);expect(restored.generationData!.records).toEqual(original.generationData!.records);
    expect(store.getSnapshot().library.projects.find(p => p.id === otherId)).toEqual(other);
  });
  it('keeps locked values and approvals exact and does not credit unborrowed elements or no-op remixes', async () => {
    const store = new ProjectStore(new MemoryStorageAdapter());await store.load();const p = remixFixture();
    p.session = setLock(approve(p.session), 'palette', true);
    const id = store.import(backupProject(p));const editor = { ...p.editor, selections: picks() };
    const mixed = remix(p.session, picks(), remixSources(p));store.updateCreative(id, mixed, editor);store.updateCreative(id, mixed, editor);await store.settled();
    const saved = parseBackup(store.export(id));expect(saved.session.current.decisions.palette).toEqual(p.session.current.decisions.palette);expect(saved.session.current.approvals.palette).toBe(true);
    expect(saved.generationData!.applications.flatMap(a => a.elements)).not.toContain('palette');expect(saved.generationData!.applications).toHaveLength(2);
    expect(saved.session.current.approvals.motion).toBe(false);expect(saved.session.history).toHaveLength(p.session.history.length + 1);
  });
  it('rejects invalid or unknown saved source references without touching the original project', () => {
    const p = remixFixture(), before = structuredClone(p);p.editor.selections.motion = 'saved:999:0';
    expect(() => parseSavedProject(p)).toThrow();expect(() => parseSavedProject(before)).not.toThrow();
  });
  it('rejects false element attribution while retaining legacy whole-proposal records', () => {
    const p = remixFixture();p.session = remix(p.session, picks(), remixSources(p));p.editor.selections = picks();
    const application = { generationId: p.generationData!.records[0].id, directionId: '0', revisionId: 2, at: p.session.history[1].at, elements: ['motion'] as Element[] };
    p.generationData!.applications = [application];expect(() => parseSavedProject(p)).toThrow('provenance');
    application.elements = ['palette'];expect(() => parseSavedProject(p)).not.toThrow();
    p.generationData!.applications.push(structuredClone(application));expect(() => parseSavedProject(p)).toThrow('provenance');
    p.generationData!.applications = [{ generationId: application.generationId, directionId: '0', revisionId: 2, at: application.at }];expect(() => parseSavedProject(p)).not.toThrow();
  });
});
