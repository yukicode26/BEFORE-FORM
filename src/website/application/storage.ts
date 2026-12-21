export const STORAGE_KEY = 'before-form.projects';
export interface StorageAdapter {
  read(): Promise<string | null>;
  write(expected: string | null, next: string): Promise<void>;
  archive(raw: string): Promise<string>;
}
export class StorageConflict extends Error {
  constructor() { super('Saved projects changed in another tab. Your edits are still here. Export them before reloading saved projects.'); }
}
export class LocalStorageAdapter implements StorageAdapter {
  private storage: () => Pick<Storage, 'getItem' | 'setItem'>;
  constructor(storage: () => Pick<Storage, 'getItem' | 'setItem'> = () => window.localStorage) { this.storage = storage; }
  async read() { return this.storage().getItem(STORAGE_KEY); }
  async write(expected: string | null, next: string) {
    const commit = () => {
      const storage = this.storage();
      if (storage.getItem(STORAGE_KEY) !== expected) throw new StorageConflict();
      storage.setItem(STORAGE_KEY, next);
    };
    // Cooperating tabs serialize writes where Web Locks are available; CAS remains the fallback.
    if (typeof navigator !== 'undefined' && navigator.locks) await navigator.locks.request(STORAGE_KEY, commit);
    else commit();
  }
  async archive(raw: string) {
    const storage = this.storage();
    let key: string;
    do { key = `${STORAGE_KEY}.recovery.${crypto.randomUUID()}`; } while (storage.getItem(key) !== null);
    storage.setItem(key, raw);
    if (storage.getItem(key) !== raw) throw new Error('The recovery copy could not be verified. The original has not been replaced.');
    return key;
  }
}
export class MemoryStorageAdapter implements StorageAdapter {
  raw: string | null = null;
  archives: string[] = [];
  async read() { return this.raw; }
  async write(expected: string | null, next: string) { if (this.raw !== expected) throw new StorageConflict(); this.raw = next; }
  async archive(raw: string) { this.archives.push(raw); return `memory-recovery-${this.archives.length}`; }
}
