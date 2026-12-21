import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseRefinementResult } from './refinementProtocol';
import { applyRefinement } from './refinement';
import { estimateUsd } from './models';
import { parseBackup, parseSavedProject } from '../application/schema';
import { restore } from '../fieldnotes-refined/domain';
// Replay the one approved real response without contacting any provider.
const response=JSON.parse(readFileSync('docs/live-refinement/evidence/live/validated-response.json','utf8'));
const before=parseSavedProject(JSON.parse(readFileSync('docs/live-refinement/evidence/live/before-project.json','utf8')));
const backup=parseBackup(readFileSync('docs/live-refinement/evidence/live/project-backup.json','utf8'));
it('validates the genuine partial Claude response and its observed usage without locked patch fields',()=>{
 const result=parseRefinementResult({changes:response.changes,rationale:response.rationale},['artDirection','layout','motion']);expect(Object.keys(result.changes).sort()).toEqual(['artDirection','layout','motion']);expect(response.usage).toMatchObject({model:'claude-haiku-5-5',inputTokens:1135,outputTokens:991,estimatedUsd:.000609});expect(estimateUsd('claude-haiku-5-5',1135,991)).toBe(.000609);expect(backup.refinementData!.records[0]).toMatchObject({mode:'live',status:'success',disposition:'accepted',accepted:['layout','motion'],appliedRevision:7});
});
it('replays selective acceptance as v7 while preserving exact locked values/source and unaccepted art',()=>{
 const result=parseRefinementResult({changes:response.changes,rationale:response.rationale},['artDirection','layout','motion']);const session=applyRefinement(before.session,result,['layout','motion'],'AI refinement · live · claude-haiku-5-5');expect(session.history.at(-1)!.id).toBe(7);expect(session.current).toEqual(backup.session.history[6].snapshot);expect(session.history.slice(0,6)).toEqual(before.session.history);for(const k of ['palette','typography','artDirection'] as const){expect(session.current.decisions[k]).toEqual(before.session.current.decisions[k]);expect(session.current.approvals[k]).toBe(true);}expect(session.current.locks).toEqual(before.session.current.locks);expect(session.current.approvals.layout).toBe(false);expect(session.current.approvals.motion).toBe(false);
});
it('validates the complete saved live history and restores its baseline as v8 without erasing v7',()=>{
 const accepted={...backup.session,current:backup.session.history[6].snapshot,history:backup.session.history.slice(0,7)};const restored=restore(accepted,6);expect(restored.current).toEqual(backup.session.current);expect(restored.history.at(-1)!.id).toBe(8);expect(restored.history[6]).toEqual(backup.session.history[6]);expect(backup.session.history.map(r=>r.id)).toEqual([1,2,3,4,5,6,7,8]);expect(restored.current.decisions).toEqual(before.session.current.decisions);expect(Object.values(restored.current.approvals).some(Boolean)).toBe(false);
});
