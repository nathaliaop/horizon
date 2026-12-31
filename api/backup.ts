import { timingSafeEqual } from 'node:crypto';
import { adminEmail, env, guarded, json, readMailed, readSaved, writeMailed, type Saved } from './_lib.js';
import { keepCopy } from './_copies.js';
import { alarmOf, ICON, mailOf, type Failed } from './_mail.js';

const isCron = (request: Request): boolean => {
  const [want, got] = [Buffer.from(`Bearer ${env('CRON_SECRET')}`), Buffer.from(request.headers.get('authorization') ?? '')];
  return env('CRON_SECRET').length >= 16 && want.length === got.length && timingSafeEqual(want, got);
};
const dayHere = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
// Without a language picked in Settings there is no phone here to ask, so it is English.
const inPt = (data: unknown): boolean => (data as { settings?: { language?: unknown } } | null)?.settings?.language === 'pt';
/** It only ever goes to ADMIN_EMAIL. */
const post = async (mail: { subject: string; html: string; text: string }, files: { filename: string; content: string }[] = []): Promise<void> => {
  const answer = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env('RESEND_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env('BACKUP_FROM_EMAIL') || 'horizon <onboarding@resend.dev>', to: [adminEmail()], ...mail,
      attachments: [...files, { filename: 'horizon.png', content: ICON, content_type: 'image/png', content_id: 'horizon-icon' }],
    }),
  });
  if (!answer.ok) throw new Error(`Resend answered ${answer.status}`);
};
/** The save as a file that Restore, in Settings, can open. */
const send = async ({ version, data }: Saved): Promise<boolean> => {
  if (!data || version === await readMailed()) return false;
  if (!env('RESEND_API_KEY')) throw new Error('RESEND_API_KEY is missing');
  const day = dayHere();
  await post({ subject: `horizon, backup ${day}`, ...mailOf(data, day, inPt(data)) }, [{ filename: `horizon-${day}.json`, content: Buffer.from(JSON.stringify(data)).toString('base64') }]);
  await writeMailed(version);
  return true;
};
/**
 * Vercel calls this every day. It keeps a copy of the save in a table of its own when something changed since the last copy.
 * The email goes out on Sundays, and only when something changed since the last one that got out. Reading every day also keeps a free Supabase project from being paused.
 * Whatever fails is told by email the same day.
 */
export const GET = (request: Request): Promise<Response> => guarded(async () => {
  if (!isCron(request)) return json({ error: 'not allowed' }, 401);
  const failed: Failed[] = [];
  const tried = async <T>(what: Failed, work: () => Promise<T>): Promise<T | null> => {
    try { return await work(); } catch (e) { failed.push(what); console.error(what, e instanceof Error ? e.message : 'failed'); return null; }
  };
  const saved = await tried('read', readSaved);
  // Neither one stops the other.
  const copied = saved && await tried('copy', () => keepCopy(saved));
  const sent = saved && new Date().getUTCDay() === 0 ? await tried('mail', () => send(saved)) : false;
  if (!failed.length) return json({ sent, copied });
  if (env('RESEND_API_KEY')) await post(alarmOf(failed, dayHere(), inPt(saved?.data))).catch((e: unknown) => console.error('alarm', e instanceof Error ? e.message : 'failed'));
  return json({ error: 'failed', failed }, 502);
});
