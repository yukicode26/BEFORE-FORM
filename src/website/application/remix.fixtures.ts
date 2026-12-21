import { makeProject } from './model';
import { toSources } from '../ai/service';
import type { GenerationRecord } from '../ai/generation';

// Synthetic regression content, not a copy of the user's saved project or a provider response.
export function remixFixture() {
  const project = makeProject('UNWRITTEN', true);
  project.session.current.project.idea = 'A synthetic interactive typography test project.';
  project.session.current.project.answers = ['Type enthusiasts.', 'Reshape a word.', 'Keyboard access and reduced motion.'];
  project.session.history[0].snapshot = structuredClone(project.session.current);
  project.editor.project = structuredClone(project.session.current.project);
  const names = ['Fracture Press', 'Liquid Drafts', 'Keystroke Archive'];
  const directions = toSources({ directions: names.map((name, i) => ({
    name, rationale: `${name} synthetic test rationale.`,
    palette: ['#111111', '#F5F2EC', i === 0 ? '#E10600' : '#D7140E', '#8A8780'],
    typography: { display: `Display ${i}`, body: `Body ${i}` },
    artDirection: `Original typographic artwork ${i}.`, layout: `Interactive type layout ${i}.`,
    motion: i === 1 ? 'Fluid letter deformation, keyboard controls, static reduced-motion states.' : `Fragment and reshape letters ${i}.`,
  })) });
  const record: GenerationRecord = {
    id: 'synthetic-unwritten-generation', projectId: project.id, projectName: 'UNWRITTEN',
    brief: structuredClone(project.session.current.project), model: 'claude-haiku-5-5', mode: 'live',
    startedAt: '2026-12-22T00:00:00.000Z', finishedAt: '2026-12-22T00:00:01.000Z', status: 'success',
    directions, usage: { model: 'claude-haiku-5-5', inputTokens: 100, outputTokens: 200, estimatedUsd: .00011 }, message: 'Synthetic regression fixture; no provider call.',
  };
  project.generationData = { schemaVersion: 1, originalDirections: structuredClone(project.directions), records: [record], applications: [] };
  return project;
}
