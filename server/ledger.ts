import { readFileSync, writeFileSync, renameSync, mkdirSync, openSync, closeSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';
import { AIError } from '../src/website/ai/protocol.ts';
import type { Config } from './config.ts';
import { estimateUsd, forModel } from './config.ts';
import { isModelId, type ModelId } from '../src/website/ai/models.ts';
export type Entry = { id: string; fingerprint: string; at: number; state: 'reserved' | 'success' | 'failed'; estimatedUsd: number; inputTokens?: number; outputTokens?: number; model: string };
export interface LedgerStorage { read(): string | null; write(raw: string): void }
export class FileLedger implements LedgerStorage {
  private path: string;
  private lock: number;
  constructor(path: string) {
    this.path = path; mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    // A second process must not open a separate budget. A stale lock requires human inspection.
    this.lock = openSync(`${path}.lock`, 'wx', 0o600);
  }
  read() { try { return readFileSync(this.path, 'utf8'); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null; throw e; } }
  write(raw: string) { writeFileSync(`${this.path}.tmp`, raw, { mode: 0o600 }); renameSync(`${this.path}.tmp`, this.path); }
  close() { closeSync(this.lock); unlinkSync(`${this.path}.lock`); }
}
export class Ledger {
  private entries: Entry[];
  private storage: LedgerStorage;
  private config: Config;
  private healthy = true;
  constructor(storage: LedgerStorage, config: Config) {
    this.storage = storage; this.config = config;
    const raw = storage.read();
    const data: unknown = raw === null ? { version: 1, entries: [] } : JSON.parse(raw);
    const d = data as { version?: unknown; entries?: unknown };
    if (d?.version !== 1 || !Array.isArray(d.entries) || d.entries.length > 100 || !d.entries.every(e => e && typeof e.id === 'string' && typeof e.fingerprint === 'string' && Number.isFinite(e.at) && e.at >= 0 && ['reserved', 'success', 'failed'].includes(e.state) && Number.isFinite(e.estimatedUsd) && e.estimatedUsd >= 0 && isModelId(e.model) && [e.inputTokens, e.outputTokens].every(n => n === undefined || (Number.isSafeInteger(n) && n >= 0))) || new Set(d.entries.map(e => e.id)).size !== d.entries.length) throw new Error('Usage ledger is invalid. Live generation is blocked; preserve the original file.');
    this.entries = d.entries;
  }
  private persist() {
    try { this.storage.write(JSON.stringify({ version: 1, entries: this.entries })); }
    catch { this.healthy = false; throw new AIError('storage', 'Usage could not be saved. Live generation is blocked. Inspect server storage before retrying.', 503); }
  }
  summary() { const estimated = this.entries.reduce((sum, e) => sum + e.estimatedUsd, 0); return { inputTokens: this.entries.reduce((n,e)=>n+(e.inputTokens??0),0), outputTokens: this.entries.reduce((n,e)=>n+(e.outputTokens??0),0), remainingUsd: Math.max(0, this.config.budgetUsd - estimated), reserved: this.entries.filter(e=>e.state==='reserved').length, estimatedUsd: this.entries.reduce((sum, e) => sum + e.estimatedUsd, 0), requests: this.entries.length, limitUsd: this.config.budgetUsd, maxRequests: this.config.maxRequests }; }
  reserve(id: string, fingerprint: string, now = Date.now(), model: ModelId = this.config.model) {
    if (!this.healthy) throw new AIError('storage', 'Usage storage needs attention. Live generation is blocked.', 503);
    if (this.entries.some(e => e.id === id)) throw new AIError('duplicate', 'This request ID has already been used. No duplicate request was sent.', 409);
    if (this.entries.filter(e => e.state === 'reserved').length >= this.config.concurrency) throw new AIError('busy', 'Another request is running or unresolved. Check the usage ledger before continuing.', 429);
    const limits = forModel(this.config, model);
    const reserve = estimateUsd(model, limits.maxInput, limits.maxOutput);
    if (this.entries.length >= this.config.maxRequests || this.summary().estimatedUsd + reserve > this.config.budgetUsd) throw new AIError('budget', 'The local request or spending limit has been reached. Review usage before changing server limits.', 429);
    if (this.entries.filter(e => now - e.at < 60000).length >= this.config.requestsPerMinute) throw new AIError('rate_limit', 'Wait a minute before generating another set of directions.', 429);
    this.entries.push({ id, fingerprint, at: now, state: 'reserved', estimatedUsd: reserve, model }); this.persist();
  }
  finish(id: string, outcome: 'success' | 'failed', usage?: { inputTokens: number; outputTokens: number }, beforeMessage = false) {
    const entry = this.entries.find(e => e.id === id);
    if (!entry) throw new Error('Unknown reservation.');
    entry.state = outcome;
    if (usage) { entry.inputTokens = usage.inputTokens; entry.outputTokens = usage.outputTokens; entry.estimatedUsd = estimateUsd(entry.model as ModelId, usage.inputTokens, usage.outputTokens); }
    else if (beforeMessage) entry.estimatedUsd = 0;
    // An uncertain timeout/failure retains its maximum reservation; it may still be billed.
    this.persist();
  }
}
