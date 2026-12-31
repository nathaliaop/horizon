import { useSyncExternalStore } from 'react';
import { merge, same } from '@/domain/merge';
import { readSave } from '@/domain/save';
import type { HorizonState } from '@/domain/types';
import { ask, cameBackWithError, mayBeIn, signOutHere } from '@/ports/cloud';
import { photos } from '@/ports/photos';
import { CLOUD, keep, keepMine, letGo, OWNED, OWNER, read } from '@/ports/space';
import { syncPhotos } from './photos';
import { readPlates } from './plates';
import { lookAhead, tellAhead } from './ahead';
import { lookAtWatch } from './watch';
import { getSnapshot, onChange, replaceState } from './store';

/** `in` is the owner, or a build without a login. Only the server can say it, and from then on it also holds without internet. `out` is a guest, who has the whole app too, kept on this device. */
export interface Account { at: 'checking' | 'out' | 'in'; /** Why the login did not happen, or ended. While it is set, the login shows before anything else. */ why?: 'refused' | 'failed' | 'unreachable' | 'ended'; /** When the cloud last had everything. */ synced: number | null; behind: boolean; /** Why the owner's own names and texts are not here. */ mineIs?: 'missing' | 'unreadable' | undefined }

/** Why the login shows on the next opening. */
const DOOR = 'horizon.door';
const SYNCED = 'horizon.synced';
const PAUSE = 4000;
interface Known { version: number; base: unknown }

const broken = CLOUD && cameBackWithError();
const door = read(DOOR);
let account: Account = {
  at: !CLOUD || OWNED ? 'in' : mayBeIn() ? 'checking' : 'out',
  ...(broken ? { why: 'failed' as const } : door === 'ended' || door === 'refused' ? { why: door } : {}), synced: null, behind: false,
};
const watchers = new Set<() => void>();
const set = (next: Partial<Account>) => { account = { ...account, ...next }; for (const w of watchers) w(); };
export const useAccount = (): Account => useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => account);

/** The last save that this device and the cloud both had. */
let known: Known | null = (() => { try { return JSON.parse(read(SYNCED) ?? 'null') as Known | null; } catch { return null; } })();
const remember = (k: Known) => { known = k; keep(SYNCED, null); keep(SYNCED, JSON.stringify(k)); };

/** Brings in what the cloud has. A device that never met it lets the cloud win, and only adds the days it lacks. */
const take = (cloud: { version: number; data: unknown }) => {
  const { state, today } = getSnapshot();
  const both = known ? merge(known.base, state, cloud.data) : merge({}, cloud.data, state);
  const read = readSave(both, today);
  if (!read) throw new Error('unreadable save');
  remember({ version: cloud.version, base: cloud.data });
  if (!same(read, state)) replaceState(read);
};
const say = (at: Account['at'], why?: Account['why']) => { const { why: _, ...rest } = account; account = rest; set({ at, ...(why ? { why } : {}) }); };
/** Opens the app again, as whoever this device now belongs to. The login page is not where they want to land. */
const reopen = () => { history.replaceState(null, '', `${location.pathname}${location.hash === '#login' ? '' : location.hash}`); location.reload(); };
const shut = async (why?: 'ended' | 'refused') => {
  if (why === 'refused') await signOutHere();
  if (!OWNED) return say('out', why);
  letGo();
  keep(DOOR, why ?? null);
  reopen();
};
/** Goes on as a guest. */
export const asGuest = (): void => { keep(DOOR, null); say('out'); };

let running: Promise<void> | null = null;
let again = false;
const round = async (look: boolean): Promise<void> => {
  if (look) {
    const got = await ask('save', 'GET');
    if (!got.ok) return fail(got.why);
    const cloud = got.body as { version: number; data: unknown; mine?: unknown; mineIs?: string };
    const news = keepMine(cloud.mine);
    if (!OWNED) {
      keep(OWNER, '1');
      keep(DOOR, null);
      // A browser that keeps nothing cannot tell the owner from a guest.
      if (read(OWNER) === null) return say('out', 'failed');
      return reopen();
    }
    const mineIs = cloud.mineIs === 'missing' || cloud.mineIs === 'unreadable' ? cloud.mineIs : undefined;
    if (news || mineIs !== account.mineIs) set({ mineIs });
    if (cloud.data && cloud.version !== known?.version) take(cloud);
    // An emptied table would otherwise refuse every save from here on.
    if (!cloud.data) known = null;
  }
  for (let tries = 0; tries < 4; tries++) {
    const sent: HorizonState = getSnapshot().state;
    if (known && same(known.base, sent)) return set({ synced: Date.now(), behind: false });
    const got = await ask('save', 'PUT', { base: known?.version ?? 0, data: sent });
    if (!got.ok) return fail(got.why);
    if (got.status === 200) remember({ version: (got.body as { version: number }).version, base: JSON.parse(JSON.stringify(sent)) });
    else take(got.body as { version: number; data: unknown });
  }
  set({ behind: true });
};
const fail = async (why: 'out' | 'refused' | 'offline' | 'failed' | 'slow'): Promise<void> => {
  if (why === 'out') return shut('ended');
  if (why === 'refused') return shut('refused');
  if (account.at === 'in') set({ behind: true }); else say('out', 'unreachable');
};
/** One at a time. `look` also asks what other devices saved. */
export const sync = (look = true): Promise<void> => {
  if (running) { again = true; return running; }
  running = round(look).then(async () => { if (account.at === 'in' && (look || (await photos.removed()).length > 0)) void syncPhotos(); if (account.at === 'in') void (look ? Promise.all([lookAtWatch(), lookAhead(), readPlates()]) : tellAhead()).catch(() => undefined); }).catch(() => fail('failed')).finally(() => { running = null; if (again && account.at === 'in') { again = false; void sync(false); } });
  return running;
};
export interface Copy { id: number; at: string; counts: { days: number; meals: number; lifts: number } | null }
/** The copies the server made by itself, the newest first. Null when it did not answer. */
export const listCopies = async (): Promise<Copy[] | null> => {
  const got = await ask('copies', 'GET');
  return got.ok ? (got.body as { copies: Copy[] }).copies : null;
};
/** One copy as the text of a file, which Restore can open. */
export const copyText = async (id: number): Promise<string | null> => {
  const got = await ask(`copies?id=${id}`, 'GET');
  return got.ok ? JSON.stringify((got.body as { data: unknown }).data) : null;
};
/** Goes back to a copy. What is here goes to the cloud first, where the server copies it too, so that this can be undone. */
export const goBackTo = async (id: number): Promise<boolean> => {
  await sync();
  if (account.at !== 'in' || account.behind) return false;
  const got = await ask('copies', 'POST', { id });
  const state = got.ok ? readSave((got.body as { data: unknown }).data, getSnapshot().today) : null;
  if (!state) return false;
  replaceState(state);
  void sync(false);
  return true;
};
/** The days stay on this device, behind the login, and the app opens again as a guest's. */
export const leave = async (): Promise<void> => { await sync(false); await signOutHere(); await shut(); };

if (CLOUD) {
  let timer = 0;
  onChange(() => { if (account.at !== 'in') return; clearTimeout(timer); timer = window.setTimeout(() => void sync(false), PAUSE); });
  document.addEventListener('visibilitychange', () => { if (account.at === 'in') void sync(!document.hidden); });
  window.addEventListener('online', () => { if (account.at === 'in') void sync(); });
  if (account.at !== 'out') void sync();
} else {
  window.addEventListener('online', () => void readPlates());
  void readPlates();
}
