import type { SavedProject } from './model';
import { sources, type Source } from '../fieldnotes-refined/domain';

// Array positions are stable: generation records are append-only and completed sets immutable.
type SourceLibrary = Pick<SavedProject, 'directions' | 'generationData'>;
export function savedRemixSources(project: SourceLibrary) {
  return (project.generationData?.records ?? []).flatMap((record, recordIndex) =>
    record.status === 'success' ? record.directions.map((direction, directionIndex) => ({
      source: { ...direction, id: `saved:${recordIndex}:${directionIndex}` },
      generationId: record.id, directionId: direction.id,
    })) : []);
}

export function remixSources(project: SourceLibrary): Source[] {
  const saved = savedRemixSources(project);
  // Keep legacy selections valid, and expose every saved set without colliding 0/1/2 IDs.
  return [...saved.toSorted((a, b) => {
    const ai = Number(a.source.id.split(':')[1]), bi = Number(b.source.id.split(':')[1]);
    return bi - ai || Number(a.source.id.split(':')[2]) - Number(b.source.id.split(':')[2]);
  }).map(entry => entry.source), ...project.directions];
}

export function remixComparison(project: SavedProject) {
  const available = remixSources(project);
  const latest = available.filter(s => s.id.startsWith('saved:'));
  // Legacy editors predate saved-proposal sources. Open the saved pair, without changing pending picks.
  const legacyExamples = JSON.stringify(project.directions) === JSON.stringify(sources)
    && !project.session.history.some(r => r.kind === 'remix')
    && Object.values(project.editor.selections).every(id => !id.startsWith('saved:'));
  return { ...project.editor,
    left: latest.length && legacyExamples && !project.editor.left.startsWith('saved:') ? latest[0].id : project.editor.left,
    right: latest.length && legacyExamples && !project.editor.right.startsWith('saved:') ? latest[1].id : project.editor.right,
  };
}
