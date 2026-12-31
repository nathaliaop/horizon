import { createHash } from 'node:crypto';
import { adminEmail, supabase } from './_lib.js';

/** Later than this a reminder is only noise. */
export const LATE = 30 * 60_000;
export interface Med { id: string; name: string; time: string; taken: boolean }
/** One day as the watch shows it. */
export interface Day { water: number; goal: number; cans: number; mostCans: number; canMg: number; meds: Med[]; rest: number; lift: string; split?: string; sets?: LiftSet[]; cardio?: Cardio }
export interface LiftSet { ex: string; name: string; n: number; of: number; kg: number; reps: number; done: boolean }
export interface Cardio { slot: string; week: number; on: string; done: boolean; parts: { name: string; sec: number; fast: boolean; n: number; of: number }[] }
/** A reminder. `med` or `ml` say what makes it pointless. */
export interface Alarm { at: number; date: string; title: string; body: string; med?: string; ml?: number }
export interface Phone { endpoint: string; keys: { p256dh: string; auth: string } }
export interface Ahead {
  days: Record<string, Day>; alarms: Alarm[]; next_at: string | null; phones: Phone[]; push_keys: { publicKey: string; privateKey: string } | null;
  key_hash: string | null; code_hash: string | null; code_until: string | null; code_tries: number;
}
/** Something tapped on the watch. */
export type Said = { id: string; date: string; at?: number } & ({ what: 'water'; ml: number } | { what: 'can'; clock: string } | { what: 'med'; med: string; on: boolean }
  | { what: 'set'; split: string; ex: string; n: number; kg: number; reps: number; on: boolean } | { what: 'cardio'; slot: string; week: number; secs: number[] });

export const print = (secret: string): string => createHash('sha256').update(secret).digest('hex');
export const obj = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : {});
export const list = (v: unknown, most: number): Record<string, unknown>[] => (Array.isArray(v) ? v.slice(0, most).map(obj) : []);
export const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
export const text = (v: unknown, most: number): string => (typeof v === 'string' ? v.slice(0, most) : '');
/** Weights come in halves and quarters. */
export const amount = (v: unknown, most: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(most, Math.max(0, Math.round(v * 100) / 100)) : 0);
export const id = (v: unknown): v is string => typeof v === 'string' && /^[\w-]{1,80}$/.test(v);
export const whole = (v: unknown, most: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(most, Math.max(0, v))) : 0);

const mine = () => `email=eq.${encodeURIComponent(adminEmail())}`;
const table = async <T>(name: string, method: string, body?: unknown): Promise<T[]> => {
  const answer = await supabase(`/rest/v1/${name}`, { method, headers: { prefer: 'return=representation,resolution=merge-duplicates' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return answer.json() as Promise<T[]>;
};
export const readAhead = async (): Promise<Ahead | null> => (await table<Ahead>(`horizon_ahead?${mine()}`, 'GET'))[0] ?? null;
export const writeAhead = async (part: Partial<Ahead>): Promise<void> => { await table('horizon_ahead?on_conflict=email', 'POST', { email: adminEmail(), ...part }); };
/** Changes the row only while `only` still holds. False means that someone else was faster. */
export const claimAhead = async (only: string, part: Partial<Ahead>): Promise<boolean> => (await table(`horizon_ahead?${mine()}&${only}`, 'PATCH', part)).length > 0;
export const readSaid = async (): Promise<Said[]> => (await table<{ data: Said }>(`horizon_said?${mine()}&select=data&order=at.asc&limit=500`, 'GET')).map((r) => r.data);
/** The same tap twice is one tap: the watch sends again what it is not sure about. */
export const addSaid = async (said: readonly Said[]): Promise<void> => {
  if (said.length) await table('horizon_said?on_conflict=id', 'POST', said.map((s) => ({ id: s.id, email: adminEmail(), date: s.date, data: s })));
};
export const dropSaid = async (ids: readonly string[]): Promise<void> => {
  if (ids.length) await table(`horizon_said?${mine()}&id=in.(${ids.map((i) => `"${i}"`).join(',')})`, 'DELETE');
};
export const clockSecret = async (): Promise<string> => (await table<{ secret: string }>('horizon_clock?select=secret', 'GET'))[0]?.secret ?? '';

/** The day as the phone left it, with what the watch said since. */
export const dayWith = (ahead: Pick<Ahead, 'days'>, date: string, said: readonly Said[]): Day => {
  const { split: _split, sets: _sets, cardio: _cardio, ...last } = ahead.days[Object.keys(ahead.days).sort().at(-1) ?? ''] ?? {} as Partial<Day>;
  const day: Day = structuredClone(ahead.days[date] ?? { goal: 2000, mostCans: 5, canMg: 80, rest: 90, ...last, water: 0, cans: 0, meds: [], lift: '' });
  for (const s of [...said].sort((a, b) => (a.at ?? 0) - (b.at ?? 0))) {
    if (s.date !== date) continue;
    if (s.what === 'water') day.water = Math.min(6000, Math.max(0, day.water + s.ml));
    if (s.what === 'can') day.cans = Math.min(day.mostCans, day.cans + 1);
    if (s.what === 'med') day.meds = day.meds.map((m) => (m.id === s.med ? { ...m, taken: s.on } : m));
    if (s.what === 'set' && day.sets && day.split === s.split) day.sets = day.sets.map((q) => (q.ex === s.ex && q.n === s.n ? { ...q, kg: s.kg, reps: s.reps, done: s.on } : q));
    if (s.what === 'cardio' && day.cardio?.slot === s.slot) day.cardio = { ...day.cardio, done: true };
  }
  return day;
};
