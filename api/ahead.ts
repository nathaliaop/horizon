import { randomInt } from 'node:crypto';
import * as push from 'web-push';
import { LATE, amount, dropSaid, id, isDate, list, obj, print, readAhead, readSaid, text, whole, writeAhead, type Alarm, type Cardio, type Day, type Phone } from './_ahead.js';
import { guarded, json, refuse } from './_lib.js';
import { tellPhones } from './_push.js';

const CODE_MINUTES = 10;
const STUCK = 3 * 60_000;
const aCardio = (c: Record<string, unknown>): Cardio | null => (id(c.slot) ? { slot: c.slot, week: whole(c.week, 100), on: text(c.on, 40), done: c.done === true,
  parts: list(c.parts, 60).map((p) => ({ name: text(p.name, 40), sec: whole(p.sec, 7200), fast: p.fast === true, n: whole(p.n, 60), of: whole(p.of, 60) })) } : null);
const aDay = (d: Record<string, unknown>, cardio = aCardio(obj(d.cardio))): Day => ({
  water: whole(d.water, 6000), goal: whole(d.goal, 6000), cans: whole(d.cans, 20), mostCans: whole(d.mostCans, 20), canMg: whole(d.canMg, 400), rest: whole(d.rest, 600), lift: text(d.lift, 60),
  meds: list(d.meds, 40).flatMap((m) => (id(m.id) ? [{ id: m.id, name: text(m.name, 80), time: text(m.time, 5), taken: m.taken === true }] : [])),
  ...(id(d.split) ? { split: d.split, sets: list(d.sets, 80).flatMap((q) => (id(q.ex) ? [{ ex: q.ex, name: text(q.name, 80), n: whole(q.n, 20), of: whole(q.of, 20), kg: amount(q.kg, 999), reps: whole(q.reps, 999), done: q.done === true }] : [])) } : {}),
  ...(cardio ? { cardio } : {}),
});
const anAlarm = (a: Record<string, unknown>): Alarm[] => (typeof a.at === 'number' && a.at > 0 && a.at < 1e14 && isDate(a.date) && text(a.title, 80)
  ? [{ at: a.at, date: a.date, title: text(a.title, 80), body: text(a.body, 160), ...(id(a.med) ? { med: a.med } : {}), ...(typeof a.ml === 'number' ? { ml: whole(a.ml, 6000) } : {}) }] : []);
const aPhone = (v: unknown): Phone | null => {
  const p = obj(v);
  const { p256dh, auth } = obj(p.keys);
  return text(p.endpoint, 1000).startsWith('https://') && typeof p256dh === 'string' && typeof auth === 'string' ? { endpoint: text(p.endpoint, 1000), keys: { p256dh, auth } } : null;
};

/** What the phone needs to know: what was tapped on the watch, and how to ask for reminders. */
export const GET = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  let [ahead, said] = await Promise.all([readAhead(), readSaid()]);
  if (!ahead?.push_keys) { await writeAhead({ push_keys: push.generateVAPIDKeys() }); ahead = await readAhead(); }
  return json({ paired: !!ahead?.key_hash, said, pushKey: ahead?.push_keys?.publicKey ?? '', phones: (ahead?.phones ?? []).map((p) => p.endpoint) });
});
/** A code to type on the watch, good for a few minutes and a few tries. Or no watch at all. Or a reminder right now, to see that they arrive. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const { act, title, body } = obj(await request.json().catch(() => null));
  if (act === 'test') {
    const ahead = await readAhead();
    // A reminder that should have left minutes ago and is still here: the clock in the database is not calling.
    const stuck = !!ahead?.next_at && Date.parse(ahead.next_at) < Date.now() - STUCK;
    return json({ phones: ahead?.phones.length ?? 0, sent: ahead ? await tellPhones(ahead, [{ title: text(title, 80), body: text(body, 160) }]) : 0, stuck });
  }
  if (act === 'unpair') { await writeAhead({ key_hash: null, code_hash: null }); return json({}); }
  if (act !== 'code') return json({ error: 'not understood' }, 400);
  const code = String(randomInt(1_000_000)).padStart(6, '0');
  await writeAhead({ code_hash: print(code), code_until: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString(), code_tries: 0 });
  return json({ code });
});
/** The coming days, as the phone sees them now. What it has taken in from the watch can go. */
export const PUT = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const body = obj(await request.json().catch(() => null));
  const days = Object.fromEntries(Object.entries(obj(body.days)).filter(([d]) => isDate(d)).slice(0, 70).map(([d, v]) => [d, aDay(obj(v))]));
  if (!Object.keys(days).length) return json({ error: 'not understood' }, 400);
  const alarms = list(body.alarms, 1500).flatMap(anAlarm).sort((a, b) => a.at - b.at);
  const phone = aPhone(body.phone);
  const old = await readAhead();
  // One that is due this very minute stays until the clock has come by for it.
  const now = Date.now();
  alarms.unshift(...(old?.alarms ?? []).filter((a) => a.at <= now && a.at > now - LATE));
  const phones = phone ? [...(old?.phones ?? []).filter((p) => p.endpoint !== phone.endpoint), phone].slice(-5) : null;
  await writeAhead({ days, alarms, next_at: alarms[0] ? new Date(alarms[0].at).toISOString() : null, ...(phones ? { phones } : {}) });
  await dropSaid((Array.isArray(body.taken) ? body.taken : []).filter(id).slice(0, 500));
  return json({});
});
