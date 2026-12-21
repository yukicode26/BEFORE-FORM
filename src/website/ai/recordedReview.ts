import backupText from '../../../docs/first-live-test/evidence/project-backup.json?raw';
import responseText from '../../../docs/first-live-test/evidence/validated-directions.json?raw';
import resultText from '../../../docs/first-live-test/evidence/result.json?raw';
import { parseBackup } from '../application/schema';
import { backupProject, renameProject } from '../application/model';
import type { ProjectStore } from '../application/store';
import { toSources } from './service';
import { parseDirections } from './protocol';
import { validateGenerationData } from './generation';

// This is the recorded fictional Stage 4B response, never a new provider request.
export function openRecordedReview(store: ProjectStore): string {
  const result = JSON.parse(resultText), response = JSON.parse(responseText);
  const state = store.getSnapshot();
  if (state.loading || state.blocked || state.error) throw new Error('Resolve the local storage notice before opening the saved review. Existing data is preserved.');
  const existing = state.library.projects.find(p=>p.generationData?.records.some(r=>r.id===response.requestId && r.mode==='live'));
  if (existing) { store.open(existing.id); return existing.id; }
  const original = parseBackup(backupText);
  const project = renameProject(original, 'AFTER HOURS — Claude live review');
  const directions = toSources(parseDirections(response));
  project.generationData = validateGenerationData({
    schemaVersion: 1, originalDirections: structuredClone(original.directions), applications: [],
    records: [{ id: response.requestId, projectId: original.id, projectName: 'AFTER HOURS', brief: original.session.history[0].snapshot.project,
      model: response.usage.model, mode: 'live', startedAt: result.startedAt, finishedAt: result.finishedAt, status: 'success', directions, usage: response.usage,
      message: 'Saved real Stage 4B response, opened locally. No new AI request was made.' }],
  }, project.session.history.length);
  // Import allocates a fresh identity and appends; it never replaces another notebook.
  return store.import(backupProject(project));
}
