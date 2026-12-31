import { useSyncExternalStore } from 'react';
import { phoneNews } from '@/domain/phone';
import { takeWatch, type WatchData } from '@/domain/watch';
import { ask } from '@/ports/cloud';
import { OWNED } from '@/ports/space';
import { getSnapshot, run } from './store';

/** The Android app: horizon itself, and what brings the watch and the scale. Its page in the store opens by itself while it is not installed. */
const APP = 'app.horizonclimb';
export const onAndroid = (): boolean => /Android/i.test(navigator.userAgent);
export interface Link { paired: boolean; at: string | null; /** The version of the app on the phone, 0 for one too old to say it. */ phone: number | null }
let link: Link | null = null;
let taken = '';
const watchers = new Set<() => void>();
const set = (next: Link) => { link = next; for (const w of watchers) w(); };
export const useWatchLink = (): Link | null => useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => link);

/** Puts what the watch counted into the diary. */
export const lookAtWatch = async (): Promise<void> => {
  const got = await ask('watch', 'GET');
  if (!got.ok) return;
  const { paired, at, data } = got.body as Omit<Link, 'phone'> & { data: WatchData | null };
  // A new day can make room for something that was still ahead.
  const mark = `${at} ${getSnapshot().today}`;
  if (data && mark !== taken) { taken = mark; run(takeWatch(data)); }
  set({ paired, at, phone: data ? data.phone ?? 0 : null });
};
/** The app opens horizon at `#phone=` and its version, and at that moment also sends what is new. */
const PHONE = 'horizon.phone';
let opened: number | null = (() => { try { return Number(localStorage.getItem(PHONE)) || null; } catch { return null; } })();
const hello = () => {
  const n = Number(/^#phone=(\d{1,6})$/.exec(location.hash)?.[1]);
  if (!n) return;
  opened = n;
  try { localStorage.setItem(PHONE, String(n)); } catch { /* full or refused */ }
  history.replaceState(null, '', location.pathname);
  if (OWNED) setTimeout(() => void lookAtWatch(), 8000);
};
hello();
window.addEventListener('hashchange', hello);
/** What a newer app on this phone would bring. */
export const usePhoneNews = (): string[] => {
  const has = [useWatchLink()?.phone ?? null, opened].filter((n) => n !== null);
  return OWNED && onAndroid() && has.length ? phoneNews(Math.max(...has)) : [];
};
export const STORE = `https://play.google.com/store/apps/details?id=${APP}`;
/** Asks for a key and hands it to the small app, by its exact name so that no other app can catch it. */
export const pairWatch = async (): Promise<boolean> => {
  const got = await ask('watch', 'POST', { act: 'pair' });
  if (!got.ok) return false;
  set({ paired: true, at: null, phone: null });
  location.href = `intent://pair?key=${(got.body as { key: string }).key}#Intent;scheme=horizon;package=${APP};end`;
  return true;
};
export const unpairWatch = async (): Promise<boolean> => {
  const got = await ask('watch', 'POST', { act: 'unpair' });
  if (got.ok) set({ paired: false, at: null, phone: null });
  return got.ok;
};
