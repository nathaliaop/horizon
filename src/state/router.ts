import { useSyncExternalStore } from 'react';
import type { Route } from '@/domain/game/trail';
import { CLOUD, OWNED } from '@/ports/space';
export type { Route } from '@/domain/game/trail';

const ROUTES: readonly Route[] = ['today', 'history', 'nutrition', 'strength', 'stability', 'running', 'body', 'blood', 'photos', 'climb', 'sheet', 'about', 'settings', 'login'];
// "settings" is spelled differently in the address because the artifact host keeps that name for itself.
const toHash = (r: Route) => (r === 'settings' ? '#setup' : `#${r}`);
/** Whoever is in, or has no login to go to, has nothing to do there. */
const read = (): Route => ROUTES.find((r) => toHash(r) === location.hash && (r !== 'login' || (CLOUD && !OWNED))) ?? 'today';

let route = read();
const watchers = new Set<() => void>();
const set = (r: Route) => { if (r === route) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } route = r; window.scrollTo(0, 0); for (const w of watchers) w(); };
window.addEventListener('hashchange', () => set(read()));

/** `at` is the part of the screen to open on. */
export const go = (r: Route, at?: string): void => {
  try { history.pushState(null, '', toHash(r)); } catch { /* some frames refuse history */ }
  set(r);
  if (at) requestAnimationFrame(() => document.getElementById(at)?.scrollIntoView());
};
window.addEventListener('popstate', () => set(read()));
export const useRoute = (): Route => useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => route);
