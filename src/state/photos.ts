import type { DateKey } from '@/domain/dates';
import { ask, storageFile } from '@/ports/cloud';
import { OWNED } from '@/ports/space';
import { ALL, photos, type Shot, type View } from '@/ports/photos';

/** The most that the free plan of Supabase takes in one file. */
const MAX_CLOUD_BYTES = 50 * 1024 * 1024;
const nameOf = (s: Shot) => `${s.date}_${s.view}_${s.id}`;
const parts = (name: string) => { const [date, view, id] = name.split('_') as [DateKey, View, string]; return { date, view, id }; };
const call = async <T>(body: Record<string, string>): Promise<T> => {
  const got = await ask('photos', 'POST', body);
  if (!got.ok) throw new Error(got.why);
  return got.body as T;
};

const round = async (): Promise<void> => {
  for (const id of await photos.removed()) { await call(id === ALL ? { act: 'clear' } : { act: 'remove', id }); await photos.told(id); }
  const cloud = await call<{ shots: string[]; gone: string[] }>({ act: 'list' });
  const there = new Map(cloud.shots.map((name) => [parts(name).id, name]));
  const gone = new Set(cloud.gone);
  const here = await photos.all();
  let failed: unknown = null;
  // One file that does not go through must not hold back the others.
  const each = async (work: () => Promise<void>) => { try { await work(); } catch (e) { failed = e; } };
  for (const s of here) await each(async () => {
    const [mine, theirs] = [nameOf(s), there.get(s.id)];
    if (gone.has(s.id)) return photos.forget(s.id);
    if (!theirs) {
      if (s.blob.size > MAX_CLOUD_BYTES) return;
      await storageFile.put((await call<{ url: string }>({ act: 'up', name: mine })).url, s.blob);
      return photos.edit(s.id, { at: mine });
    }
    if (theirs === mine) return s.at === mine ? undefined : photos.edit(s.id, { at: mine });
    if (s.at && s.at !== theirs) return photos.edit(s.id, { at: theirs, date: parts(theirs).date, view: parts(theirs).view });
    await call({ act: 'move', name: theirs, to: mine });
    return photos.edit(s.id, { at: mine });
  });
  const known = new Set(here.map((s) => s.id));
  for (const name of cloud.shots) if (!known.has(parts(name).id) && !gone.has(parts(name).id)) await each(async () => {
    await photos.receive({ ...parts(name), at: name, blob: await storageFile.get((await call<{ url: string }>({ act: 'down', name })).url) });
  });
  if (failed) throw failed;
};

let running: Promise<void> | null = null;
let again = false;
/** Makes this device and the cloud hold the same photos. What fails stays here and goes up the next time. */
export const syncPhotos = (): Promise<void> => {
  if (!OWNED) return Promise.resolve();
  if (running) { again = true; return running; }
  running = (async () => { do { again = false; await round().catch(() => undefined); } while (again); })().finally(() => { running = null; });
  return running;
};
