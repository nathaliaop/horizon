import type { Change } from '@/domain/changes';

/** An endless list on this device. IndexedDB has room for many years, which the save file does not. */
export interface HistoryStore { add(list: readonly Change[]): Promise<void>; all(): Promise<Change[]>; replace(list: readonly Change[]): Promise<void> }

const done = (tx: IDBTransaction) => new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error ?? new Error('history')); });
export const deviceHistory = (name: string): HistoryStore => {
  let opening: Promise<IDBDatabase> | null = null;
  const db = () => (opening ??= new Promise<IDBDatabase>((ok, no) => {
    const ask = indexedDB.open(name, 1);
    ask.onupgradeneeded = () => { ask.result.createObjectStore('changes', { autoIncrement: true }); };
    ask.onsuccess = () => ok(ask.result);
    ask.onerror = () => no(ask.error ?? new Error('history'));
  }));
  const write = async (list: readonly Change[], clear: boolean) => {
    const tx = (await db()).transaction('changes', 'readwrite');
    const box = tx.objectStore('changes');
    if (clear) box.clear();
    for (const c of list) box.add(c);
    await done(tx);
  };
  // Where the browser refuses to store it, the app goes on without a history.
  return {
    add: (list) => write(list, false).catch(() => undefined),
    replace: (list) => write(list, true).catch(() => undefined),
    all: async () => {
      try {
        const ask = (await db()).transaction('changes').objectStore('changes').getAll() as IDBRequest<Change[]>;
        return await new Promise<Change[]>((ok, no) => { ask.onsuccess = () => ok(ask.result); ask.onerror = () => no(ask.error ?? new Error('history')); });
      } catch { return []; }
    },
  };
};
