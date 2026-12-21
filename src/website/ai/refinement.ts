import { elements, labels, remix, type Decisions, type Element, type Session } from '../fieldnotes-refined/domain';
import { object, type AIProvider, type Usage } from './protocol';
import { parseRefinementRequest, parseRefinementResult, exact, type RefinementRequest, type RefinementResult } from './refinementProtocol';
export type RefinementService = AIProvider<RefinementRequest, RefinementResult & { usage?: Usage }>;
export type RefinementRecord = {
  id: string; projectId: string; baseRevision: number; baseline: Decisions; request: RefinementRequest;
  startedAt: string; finishedAt: string | null; mode: 'mock'|'live';
  status: 'generating'|'success'|'failed'|'cancelled'|'interrupted';
  result: RefinementResult | null; usage: Usage | null; message: string;
  disposition: 'pending'|'accepted'|'rejected'; accepted: Element[]; appliedRevision: number | null;
};
export type RefinementData = { schemaVersion: 1; records: RefinementRecord[] };
const invalid = (): never => { throw new Error('Saved refinement history is invalid. Original data is preserved.'); };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function validateRefinementData(raw: unknown, session: Session): RefinementData {
  const data = exact(raw,['schemaVersion','records']);
  if (data.schemaVersion !== 1 || !Array.isArray(data.records) || data.records.length > 500) return invalid();
  const records = data.records.map(raw => {
    const r = exact(raw,['id','projectId','baseRevision','baseline','request','startedAt','finishedAt','mode','status','result','usage','message','disposition','accepted','appliedRevision']);
    if (typeof r.id !== 'string' || typeof r.projectId !== 'string' || !r.projectId || !Number.isSafeInteger(r.baseRevision) || Number(r.baseRevision) < 1 || Number(r.baseRevision) > session.history.length) return invalid();
    const request = parseRefinementRequest(r.request);
    if (request.requestId !== r.id || !['mock','live'].includes(String(r.mode)) || !['generating','success','failed','cancelled','interrupted'].includes(String(r.status)) || !['pending','accepted','rejected'].includes(String(r.disposition)) || typeof r.message !== 'string' || r.message.length > 2000) return invalid();
    const base = session.history[Number(r.baseRevision)-1].snapshot;
    if (!same(r.baseline, base.decisions) || !same(request.locks, base.locks) || !same(request.brief, base.project)) return invalid();
    const date = (v: unknown) => typeof v === 'string' && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
    if (!date(r.startedAt) || (r.finishedAt !== null && (!date(r.finishedAt) || String(r.finishedAt) < String(r.startedAt))) || ((r.status === 'generating') !== (r.finishedAt === null))) return invalid();
    const result = r.status === 'success' ? parseRefinementResult(r.result, request.requested) : r.result === null ? null : invalid();
    let usage: Usage | null = null;
    if (r.usage !== null) {
      const u = exact(r.usage,['model','inputTokens','outputTokens','estimatedUsd']);
      if (r.mode !== 'live' || u.model !== request.model || ![u.inputTokens,u.outputTokens].every(v => Number.isSafeInteger(v) && Number(v) >= 0) || typeof u.estimatedUsd !== 'number' || !Number.isFinite(u.estimatedUsd) || u.estimatedUsd < 0) return invalid();
      usage = u as unknown as Usage;
    }
    if (r.status === 'success' && r.mode === 'live' && !usage) return invalid();
    if (!Array.isArray(r.accepted) || new Set(r.accepted).size !== r.accepted.length || r.accepted.some(k=>!request.requested.includes(k))) return invalid();
    if (r.disposition === 'accepted') {
      if (!result || !r.accepted.length || !Number.isSafeInteger(r.appliedRevision) || Number(r.appliedRevision) !== Number(r.baseRevision)+1 || Number(r.appliedRevision) > session.history.length) return invalid();
      const expected = applyRefinement({ ...session, current: base, history: session.history.slice(0,Number(r.baseRevision)) }, result, r.accepted as Element[], `AI refinement · ${r.mode} · ${request.model}`);
      if (!same(expected.current, session.history[Number(r.appliedRevision)-1].snapshot)) return invalid();
    } else if (r.accepted.length || r.appliedRevision !== null || (r.disposition === 'rejected' && !result)) return invalid();
    return { ...r, request, baseline: structuredClone(base.decisions), result, usage } as RefinementRecord;
  });
  if (new Set(records.map(r=>r.id)).size !== records.length) return invalid();
  return { schemaVersion: 1, records };
}
export function applyRefinement(session: Session, result: RefinementResult, accepted: Element[], source: string): Session {
  if (!accepted.length || new Set(accepted).size !== accepted.length || accepted.some(k=>!elements.includes(k) || !Object.hasOwn(result.changes,k))) throw new Error('Select valid proposed changes.');
  const candidate = structuredClone(session.current.decisions);
  for (const k of accepted) {
    // Domain enforcement always wins over model output and UI selection.
    if (!session.current.locks[k]) Object.assign(candidate, { [k]: { value: structuredClone(result.changes[k]), source } });
  }
  const next = remix(session, Object.fromEntries(elements.map(k=>[k,'refinement'])) as Record<Element,string>, [{ id:'refinement', name:source, rationale:result.rationale, decisions:candidate }]);
  if (next === session) return session;
  const changed = accepted.filter(k=>!session.current.locks[k] && !same(session.current.decisions[k],next.current.decisions[k]));
  const revision = next.history.at(-1)!;
  return { ...next, history: [...next.history.slice(0,-1), { ...revision, summary: `Accepted AI refinement · ${changed.map(k=>labels[k]).join(', ')}` }] };
}
export function mockRefinementService(fail = false): RefinementService {
  return { async propose(raw, signal) {
    const request = parseRefinementRequest(raw);
    await new Promise<void>((resolve,reject)=>{
      const abort=()=>{clearTimeout(timer);reject(new DOMException('Cancelled','AbortError'));};
      const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},650);
      if(signal.aborted)abort();else signal.addEventListener('abort',abort,{once:true});
    });
    if (fail) throw new Error('Simulated refinement failed. Your working direction is unchanged.');
    const ja = request.outputLanguage === 'ja';
    const values = {
      palette: ['#173D32','#F4F1E8','#BDCC9B','#D8A56C'],
      typography: { display:'Arial', body:'Arial' },
      artDirection: ja ? '夜の植物と人の手を自然な光で撮影。背景を整理し、落ち着いた印象を保つ。' : 'Use warm evening photographs of plants and hands. Simplify backgrounds and keep a calm, human atmosphere.',
      layout: ja ? '余白を広くし、読みやすい一列の構成にする。大きな写真と短い説明を交互に配置。' : 'Use a calm single-column rhythm, generous space and alternating full-width imagery with concise explanations.',
      motion: ja ? '操作時のみ短いフェードを使う。動きを減らす設定では即時に切り替える。' : 'Use short fades on explicit interaction. Switch instantly when reduced motion is requested.'
    };
    return parseRefinementResult({ changes:Object.fromEntries(request.requested.map(k=>[k,values[k]])), rationale:ja ? '選択した要素を整理し、既存の方向性と統一しました。これはモックの提案です。' : `Simplified the selected elements to support ${request.purpose === 'remix' ? 'a coherent remix' : 'the existing direction'}. This deterministic example does not interpret your feedback.` },request.requested);
  } };
}
export function refinementValues(decisions: Decisions) { return Object.fromEntries(elements.map(k=>[k,structuredClone(decisions[k].value)])) as RefinementRequest['context']; }
// Keep a plain-object check available to consumers validating provider envelopes.
export { object };
