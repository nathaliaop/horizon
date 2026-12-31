import { adminEmail, supabase, type Saved } from './_lib.js';
import { countsOf } from './_mail.js';

const KEPT = 14 * 24 * 3_600_000;
const mine = () => `email=eq.${encodeURIComponent(adminEmail())}`;
const table = async <T>(query: string, method = 'GET', body?: unknown): Promise<T[]> => {
  const answer = await supabase(`/rest/v1/horizon_copies${query}`, { method, headers: { prefer: 'return=representation' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return answer.json() as Promise<T[]>;
};
export interface Copy { id: number; at: string; counts: ReturnType<typeof countsOf> | null }
/** The newest first. */
export const listCopies = (): Promise<Copy[]> => table<Copy>(`?${mine()}&select=id,at,counts&order=at.desc`);
export const readCopy = async (id: number): Promise<unknown> => (await table<{ data: unknown }>(`?${mine()}&id=eq.${id}&select=data`))[0]?.data ?? null;
/**
 * Copies the save unless the newest copy already is this version, and then drops the ones past their time.
 * One that is about to go does not count as a copy, so a save that nobody touches for months still has one.
 */
export const keepCopy = async ({ version, data }: Saved): Promise<boolean> => {
  if (!data) return false;
  const since = encodeURIComponent(new Date(Date.now() - KEPT).toISOString());
  const [last] = await table<{ version: number }>(`?${mine()}&at=gte.${since}&select=version&order=at.desc&limit=1`);
  const fresh = last?.version !== version;
  if (fresh) await table('?select=id', 'POST', { email: adminEmail(), version, data, counts: countsOf(data), at: new Date().toISOString() });
  await table(`?${mine()}&at=lt.${since}&select=id`, 'DELETE');
  return fresh;
};
