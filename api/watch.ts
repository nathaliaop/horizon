import { createHash, randomBytes } from 'node:crypto';
import { adminEmail, guarded, json, refuse, supabase } from './_lib.js';

const KINDS = ['run', 'treadmill', 'walk', 'hike', 'bike', 'elliptical', 'stairs', 'other'];
const print = (key: string) => createHash('sha256').update(key).digest('hex');
const mine = () => `email=eq.${encodeURIComponent(adminEmail())}`;
const table = async (query: string, method = 'GET', body?: unknown): Promise<{ data: unknown; updated_at: string | null }[]> => {
  const answer = await supabase(`/rest/v1/horizon_watch${query}`, { method, headers: { prefer: 'return=representation,resolution=merge-duplicates' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return answer.json() as Promise<{ data: unknown; updated_at: string | null }[]>;
};

const obj = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? v as Record<string, unknown> : {});
const list = (v: unknown, most: number): Record<string, unknown>[] => (Array.isArray(v) ? v.slice(-most).map(obj) : []);
const number = (v: unknown, most: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= most;
const span = (x: Record<string, unknown>) => (typeof x.id === 'string' && x.id.length > 0 && x.id.length <= 80 && number(x.start, 1e14) && number(x.end, 1e14) && x.end > x.start ? [{ id: x.id, start: x.start, end: x.end }] : []);
/** Only what the diary knows how to read, whatever was sent. */
const clean = (raw: unknown) => {
  const all = obj(raw);
  return {
    sleeps: list(all.sleeps, 200).flatMap(span),
    workouts: list(all.workouts, 400).flatMap((x) => span(x).map((s) => ({ ...s, kind: KINDS.includes(String(x.kind)) ? x.kind : 'other', ...(number(x.km, 500) ? { km: x.km } : {}), ...(number(x.bpm, 260) ? { bpm: x.bpm } : {}) }))),
    steps: list(all.steps, 40).flatMap((x) => (typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && number(x.count, 200_000) ? [{ date: x.date, count: Math.round(x.count) }] : [])),
    weights: list(all.weights, 200).flatMap((x) => (number(x.at, 1e14) && number(x.kg, 400) ? [{ at: x.at, kg: x.kg }] : [])),
    ...(number(all.phone, 1e6) ? { phone: Math.round(all.phone) } : {}),
  };
};

/** What the watch counted, for horizon. */
export const GET = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const row = (await table(`?${mine()}&select=data,updated_at`))[0];
  return json({ paired: !!row, at: row?.updated_at ?? null, data: row?.data ?? null });
});
/** A new key for the small app, shown once. The one before stops working. Or no key at all. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const { act } = obj(await request.json().catch(() => null));
  if (act === 'unpair') { await table(`?${mine()}`, 'DELETE'); return json({}); }
  if (act !== 'pair') return json({ error: 'not understood' }, 400);
  const key = `hw_${randomBytes(32).toString('base64url')}`;
  await table('?on_conflict=email', 'POST', { email: adminEmail(), key_hash: print(key), data: null, updated_at: null });
  return json({ key });
});
/** The small app hands over the last weeks. Its key opens this and nothing else. */
export const PUT = (request: Request): Promise<Response> => guarded(async () => {
  const key = /^Bearer (hw_[\w-]{43})$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!key || !adminEmail()) return json({ error: 'not allowed' }, 401);
  const text = await request.text();
  if (text.length > 500_000) return json({ error: 'too much' }, 413);
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return json({ error: 'not understood' }, 400); }
  const saved = await table(`?${mine()}&key_hash=eq.${print(key)}&select=updated_at`, 'PATCH', { data: clean(raw), updated_at: new Date().toISOString() });
  return saved.length ? json({}) : json({ error: 'not allowed' }, 401);
});
