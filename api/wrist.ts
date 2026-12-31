import { randomBytes } from 'node:crypto';
import { addSaid, amount, claimAhead, dayWith, id, isDate, list, obj, print, readAhead, readSaid, text, whole, type Ahead, type Said } from './_ahead.js';
import { adminEmail, guarded, json } from './_lib.js';

const MOST_TRIES = 5;
const no = () => json({ error: 'not allowed' }, 401);
const known = async (request: Request): Promise<Ahead | null> => {
  const key = /^Bearer (hr_[\w-]{43})$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!key || !adminEmail()) return null;
  const ahead = await readAhead();
  return ahead?.key_hash === print(key) ? ahead : null;
};
const aTap = (s: Record<string, unknown>): Said[] => {
  if (typeof s.id !== 'string' || !/^[\w-]{8,60}$/.test(s.id) || !isDate(s.date)) return [];
  const base = { id: s.id, date: s.date, ...(typeof s.at === 'number' && s.at > 0 && s.at < 1e14 ? { at: Math.round(s.at) } : {}) };
  if (s.what === 'water' && typeof s.ml === 'number' && Math.abs(s.ml) <= 2000 && Number.isInteger(s.ml)) return [{ ...base, what: 'water', ml: s.ml }];
  if (s.what === 'can' && typeof s.clock === 'string' && /^\d{2}:\d{2}$/.test(s.clock)) return [{ ...base, what: 'can', clock: s.clock }];
  if (s.what === 'med' && text(s.med, 80)) return [{ ...base, what: 'med', med: text(s.med, 80), on: s.on === true }];
  if (s.what === 'set' && id(s.split) && id(s.ex)) return [{ ...base, what: 'set', split: s.split, ex: s.ex, n: whole(s.n, 20), kg: amount(s.kg, 999), reps: whole(s.reps, 999), on: s.on === true }];
  if (s.what === 'cardio' && id(s.slot) && Array.isArray(s.secs)) return [{ ...base, what: 'cardio', slot: s.slot, week: whole(s.week, 100), secs: s.secs.slice(0, 60).map((n) => whole(n, 7200)) }];
  return [];
};

/** The watch shows the code from Settings and gets a key of its own, once. Wrong codes run out. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const { code } = obj(await request.json().catch(() => null));
  if (!adminEmail() || typeof code !== 'string' || !/^\d{6}$/.test(code)) return no();
  const ahead = await readAhead();
  if (!ahead?.code_hash || !ahead.code_until || Date.parse(ahead.code_until) < Date.now() || ahead.code_tries >= MOST_TRIES) return no();
  // The try is counted before the code is looked at, so many at once are no way around it.
  if (!await claimAhead(`code_tries=eq.${ahead.code_tries}&code_hash=eq.${ahead.code_hash}`, { code_tries: ahead.code_tries + 1 })) return no();
  if (ahead.code_hash !== print(code)) return no();
  const key = `hr_${randomBytes(32).toString('base64url')}`;
  return await claimAhead(`code_hash=eq.${ahead.code_hash}`, { key_hash: print(key), code_hash: null }) ? json({ key }) : no();
});
/** Takes what was tapped, and answers with the days as they now stand. */
export const PUT = (request: Request): Promise<Response> => guarded(async () => {
  const ahead = await known(request);
  if (!ahead) return no();
  const body = obj(await request.json().catch(() => null));
  if (!isDate(body.date)) return json({ error: 'not understood' }, 400);
  await addSaid(list(body.said, 200).flatMap(aTap));
  const said = await readSaid();
  const from = body.date;
  // Two weeks more, so the watch knows them without internet. Each answer brings new ones.
  const days = [from, ...Object.keys(ahead.days).filter((d) => d > from).sort()].slice(0, 15);
  return json({ days: Object.fromEntries(days.map((d) => [d, dayWith(ahead, d, said)])) });
});
