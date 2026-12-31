import { setMine } from '@/domain/mine';

/** Only a build that was given a Supabase project has a login. The demo never does. */
export const CLOUD = __SUPABASE_URL__ !== '' && __SUPABASE_KEY__ !== '';
export const DEMO = import.meta.env.MODE === 'demo';

/** Set once the server has said that this is the owner. */
export const OWNER = 'horizon.owner';
export const keep = (key: string, value: string | null): void => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* full or refused */ } };
export const read = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };

/**
 * Whether the owner is in. It never changes while the app is open: going in or out opens it again, so what a guest
 * writes and what the owner writes can never touch.
 */
export const OWNED = CLOUD && read(OWNER) !== null;
/** What only the owner sees, as the server last sent it, so it is here without internet too. */
const MINE = 'horizon.mine';
if (OWNED) { try { setMine(JSON.parse(read(MINE) ?? 'null')); } catch { /* the server sends it again */ } }
/** True when it is new. */
export const keepMine = (raw: unknown): boolean => {
  const text = JSON.stringify(raw ?? null);
  if (text === read(MINE)) return false;
  keep(MINE, text);
  setMine(raw);
  return true;
};
export const letGo = (): void => { keep(OWNER, null); keep(MINE, null); };
/** Where this person's days, history and photos are kept. */
const SPACE = DEMO ? 'horizon.demo' : CLOUD && !OWNED ? 'horizon.guest' : 'horizon';
export const SAVE = SPACE === 'horizon' ? 'horizon.save.v1' : `${SPACE}.v1`;
export const HISTORY = `${SPACE}.history`;
export const PHOTOS = SPACE === 'horizon.guest' ? 'horizon.guest.photos' : 'horizon.photos';
