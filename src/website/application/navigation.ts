// Navigation stays on the current origin so browser-local projects are never moved.
export function applicationUrl(projectId: string | null, proposals = false) {
  const query = new URLSearchParams({ concept: 'fieldnotes-app' });
  if (projectId) query.set('project', projectId);
  query.set('view', projectId ? proposals ? 'proposals' : 'studio' : 'projects');
  return `/?${query}`;
}
export function readApplicationRoute(search: string) {
  const q = new URLSearchParams(search);
  return { review: q.get('review') === 'stage4b', projectId: q.get('project'), projects: q.get('view') === 'projects', proposals: q.get('view') === 'proposals' };
}
export function rootScreen(search: string) {
  const q = new URLSearchParams(search);
  if (q.get('review') === 'stage4b' || q.get('concept') === 'fieldnotes-app') return 'application';
  if (q.has('library')) return 'library';
  if (q.get('concept') === 'fieldnotes-refined') return 'refined';
  return ['fieldnotes','light-table','viewfinder'].includes(q.get('concept') ?? '') || q.get('concept') === 'comparison' ? 'concepts' : 'application';
}
