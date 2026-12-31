import { useSyncExternalStore } from 'react';
import { aheadOf, takeSaid, type Said } from '@/domain/ahead';
import { ask } from '@/ports/cloud';
import { pushAddress } from '@/ports/push';
import { getSnapshot, run } from './store';

export interface AheadState { /** The app on the watch has its key. */ paired: boolean; /** Reminders reach this phone with horizon closed. */ rings: boolean }
interface Told extends Pick<AheadState, 'paired'> { said: Said[]; pushKey: string; phones: string[] }
let now: AheadState | null = null;
let told: Told | null = null;
let last = '';
const watchers = new Set<() => void>();
const set = (next: AheadState) => { now = next; for (const w of watchers) w(); };
export const useAhead = (): AheadState | null => useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => now);
export const ringsClosed = (): boolean => now?.rings === true;

/** Tells the server what the coming days look like, when that changed and there is someone to show it to. */
export const tellAhead = async (): Promise<void> => {
  if (!told) return;
  const phone = await pushAddress(told.pushKey);
  const mine = !!phone?.endpoint && told.phones.includes(phone.endpoint);
  if (!told.paired && !told.phones.length && !phone) return set({ paired: false, rings: false });
  const { state, today } = getSnapshot();
  const plan = aheadOf(state, today, Date.now());
  const taken = told.said.map((s) => s.id);
  const next = JSON.stringify(plan);
  if (next !== last || taken.length || (phone && !mine)) {
    const got = await ask('ahead', 'PUT', { ...plan, taken, ...(phone && !mine ? { phone } : {}) });
    if (!got.ok) return;
    last = next;
    told = { ...told, said: [], phones: phone?.endpoint ? [...new Set([...told.phones, phone.endpoint])] : told.phones };
  }
  set({ paired: told.paired, rings: !!phone });
};
/** Asks what was tapped on the watch and writes it down. */
export const lookAhead = async (): Promise<void> => {
  const got = await ask('ahead', 'GET');
  if (!got.ok) return;
  told = got.body as Told;
  if (told.said.length) run(takeSaid(told.said));
  await tellAhead();
};
/** Sends one reminder the way the real ones go, and says where it stopped. */
export const testAhead = async (title: string, body: string): Promise<'sent' | 'stuck' | 'unknown' | 'refused' | 'offline'> => {
  await lookAhead();
  const got = await ask('ahead', 'POST', { act: 'test', title, body });
  if (!got.ok) return 'offline';
  const { phones, sent, stuck } = got.body as { phones: number; sent: number; stuck: boolean };
  return !phones ? 'unknown' : !sent ? 'refused' : stuck ? 'stuck' : 'sent';
};
/** The code to type on the watch. */
export const wristCode = async (): Promise<string | null> => { const got = await ask('ahead', 'POST', { act: 'code' }); return got.ok ? (got.body as { code: string }).code : null; };
export const wristOff = async (): Promise<boolean> => { const got = await ask('ahead', 'POST', { act: 'unpair' }); if (got.ok) await lookAhead(); return got.ok; };
