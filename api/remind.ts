import { timingSafeEqual } from 'node:crypto';
import { LATE, claimAhead, clockSecret, dayWith, readAhead, readSaid } from './_ahead.js';
import { env, guarded, json } from './_lib.js';
import { tellPhones } from './_push.js';

const isClock = async (request: Request): Promise<boolean> => {
  const got = /^Bearer (\w{64})$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!got) return false;
  const want = await clockSecret();
  return want.length === 64 && timingSafeEqual(Buffer.from(want), Buffer.from(got));
};
/** The database calls this in the minute a reminder is due. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  if (!env('SUPABASE_SECRET_KEY') || !await isClock(request)) return json({ error: 'not allowed' }, 401);
  const ahead = await readAhead();
  if (!ahead?.next_at || !ahead.push_keys) return json({ sent: 0 });
  const now = Date.now();
  const rest = ahead.alarms.filter((a) => a.at > now);
  // Taken off the list first, so that two calls at once cannot send it twice.
  if (!await claimAhead(`next_at=eq.${encodeURIComponent(ahead.next_at)}`, { alarms: rest, next_at: rest[0] ? new Date(rest[0].at).toISOString() : null })) return json({ sent: 0 });
  const said = await readSaid();
  const due = ahead.alarms.filter((a) => {
    if (a.at > now || a.at < now - LATE) return false;
    const day = dayWith(ahead, a.date, said);
    return a.med ? !day.meds.some((m) => m.id === a.med && m.taken) : a.ml === undefined || day.water < a.ml;
  });
  return json({ sent: await tellPhones(ahead, due) });
});
