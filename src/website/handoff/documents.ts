import type { SavedProject } from '../application/model';
import { hasDraftEdits } from '../application/model';
import { createDeveloperHandoff, renderHandoff, same, type DeveloperHandoffDocument, type HandoffBundle } from './bundle';
export function captureDeveloperHandoff(project:SavedProject,expected?:HandoffBundle):{project:SavedProject;document:DeveloperHandoffDocument} {
  const bundle=createDeveloperHandoff(project.session,{projectId:project.id,generationData:project.generationData,refinementData:project.refinementData,unsavedEdits:hasDraftEdits(project)});
  if(!bundle.readiness.ready)throw new Error('Save the complete brief and feedback, then approve all five current decisions before exporting.');
  if(expected&&!same(bundle,expected))throw new Error('The saved revision changed. Review the current handoff before exporting.');
  const existing=project.handoffs.find((d):d is DeveloperHandoffDocument=>d.schemaVersion===2&&d.revisionId===bundle.project.revisionId&&same(d.bundle,bundle));
  if(existing)return {project,document:existing};
  const document:DeveloperHandoffDocument={id:crypto.randomUUID(),schemaVersion:2,revisionId:bundle.project.revisionId,createdAt:new Date().toISOString(),text:renderHandoff(bundle).markdown,bundle};
  return {project:{...project,handoffs:[...project.handoffs,document]},document};
}
