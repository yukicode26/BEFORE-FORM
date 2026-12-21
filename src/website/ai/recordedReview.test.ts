import { expect, it } from 'vitest';
import { openRecordedReview } from './recordedReview';
import { ProjectStore } from '../application/store';
import { MemoryStorageAdapter } from '../application/storage';
it('opens the actual recorded response independently, preserves existing projects, and does not duplicate on reopen/reload',async()=>{
  const storage=new MemoryStorageAdapter(),store=new ProjectStore(storage);await store.load();store.create('My existing work',true);await store.settled();const before=structuredClone(store.getSnapshot().library.projects[0]);
  const id=openRecordedReview(store);await store.settled();const p=store.getSnapshot().library.projects.find(p=>p.id===id)!;
  expect(p.session.current.project.name).toBe('AFTER HOURS — Claude live review');expect(p.generationData?.records[0].directions.map(d=>d.name)).toEqual(['Lamplight Greenhouse','Field Notes Studio','Night Shift Market']);expect(p.generationData?.records[0].usage).toMatchObject({inputTokens:816,outputTokens:1605});
  expect(store.getSnapshot().library.projects[0]).toEqual(before);expect(openRecordedReview(store)).toBe(id);expect(store.getSnapshot().library.projects).toHaveLength(2);
  const restored=new ProjectStore(storage);await restored.load();expect(openRecordedReview(restored)).toBe(id);expect(restored.getSnapshot().library.projects).toHaveLength(2);
});
it('does not overwrite or bypass blocked storage',async()=>{const adapter=new MemoryStorageAdapter();adapter.raw='original corrupt data';const store=new ProjectStore(adapter);await store.load();expect(()=>openRecordedReview(store)).toThrow(/storage/);expect(adapter.raw).toBe('original corrupt data');});
