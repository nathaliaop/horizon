import type { DateKey } from '@/domain/dates';
import { PHOTOS } from './space';

/** `side` is the left one: it was the only side at first. */
export type View = 'front' | 'side' | 'right' | 'back' | 'meal';
/** One progress photo or photo of a meal. They live in this browser, never in the save. With a login a copy is also in the cloud, and `at` is its name there. */
export interface Shot { id: string; date: DateKey; view: View; blob: Blob; at?: string }

/** Stands for every photo in the list of what was removed. */
export const ALL = '*';

let opening: Promise<IDBDatabase> | null = null;
const db = () => (opening ??= new Promise<IDBDatabase>((ok, no) => {
  const ask = indexedDB.open(PHOTOS, 2);
  ask.onupgradeneeded = (e) => {
    if (e.oldVersion < 1) ask.result.createObjectStore('shots', { keyPath: 'id' });
    // What was removed here and the cloud has not heard about yet.
    ask.result.createObjectStore('removed');
  };
  ask.onsuccess = () => { ask.result.onversionchange = () => { ask.result.close(); opening = null; }; ok(ask.result); };
  ask.onerror = () => { opening = null; no(ask.error ?? new Error('photos')); };
}));
const write = async (change: (shots: IDBObjectStore, removed: IDBObjectStore) => void): Promise<void> => {
  const tx = (await db()).transaction(['shots', 'removed'], 'readwrite');
  change(tx.objectStore('shots'), tx.objectStore('removed'));
  await new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error ?? new Error('photos')); });
};
const readAll = async <T>(from: 'shots' | 'removed', keys = false): Promise<T[]> => {
  const box = (await db()).transaction(from).objectStore(from);
  const ask = (keys ? box.getAllKeys() : box.getAll()) as IDBRequest<T[]>;
  return new Promise<T[]>((ok, no) => { ask.onsuccess = () => ok(ask.result); ask.onerror = () => no(ask.error ?? new Error('photos')); });
};
export const photos = {
  all: async (): Promise<Shot[]> => (await readAll<Shot>('shots')).sort((a, b) => a.date.localeCompare(b.date)),
  one: async (id: string): Promise<Shot | undefined> => {
    const ask = (await db()).transaction('shots').objectStore('shots').get(id) as IDBRequest<Shot | undefined>;
    return new Promise((ok, no) => { ask.onsuccess = () => ok(ask.result); ask.onerror = () => no(ask.error ?? new Error('photos')); });
  },
  save: (shot: Shot): Promise<void> => write((shots) => { shots.put(shot); }),
  /** Changes one that is still here. One that was removed meanwhile does not come back. */
  edit: (id: string, next: Partial<Pick<Shot, 'date' | 'view' | 'at'>>): Promise<void> => write((shots) => { const ask = shots.get(id) as IDBRequest<Shot | undefined>; ask.onsuccess = () => { if (ask.result) shots.put({ ...ask.result, ...next }); }; }),
  remove: (id: string): Promise<void> => write((shots, removed) => { shots.delete(id); removed.put(true, id); }),
  clear: (): Promise<void> => write((shots, removed) => { shots.clear(); removed.clear(); removed.put(true, ALL); }),
  /** From the cloud, unless it was removed here while it was on the way. */
  receive: (shot: Shot): Promise<void> => write((shots, removed) => { const ask = removed.getAllKeys(); ask.onsuccess = () => { if (!ask.result.includes(shot.id) && !ask.result.includes(ALL)) shots.put(shot); }; }),
  /** Removed on another device: nothing to tell the cloud. */
  forget: (id: string): Promise<void> => write((shots) => { shots.delete(id); }),
  removed: (): Promise<string[]> => readAll<string>('removed', true),
  told: (id: string): Promise<void> => write((_, removed) => { removed.delete(id); }),
};
