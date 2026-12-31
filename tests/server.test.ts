import { alarmOf, countsOf, mailOf } from '../api/_mail';
import { createECDH, randomBytes } from 'node:crypto';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import * as ai from '../api/ai';
import * as backup from '../api/backup';
import * as copies from '../api/copies';
import * as photos from '../api/photos';
import * as watch from '../api/watch';
import * as ahead from '../api/ahead';
import * as remind from '../api/remind';
import * as wrist from '../api/wrist';
import * as save from '../api/save';
import { MINE } from './owner';

const pass = (method = 'oauth') => `h.${Buffer.from(JSON.stringify({ amr: [{ method }] })).toString('base64url')}.s`;
let user: Record<string, unknown> | null;
let row: { version: number; data: unknown; mailed_version?: number } | null;
let calls: { url: string; init: RequestInit | undefined }[];
let mailStatus: number;
let kept: { id: number; version: number; data: unknown; at: string; counts?: unknown }[];
let copyStatus: number;
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
let link: { key_hash: string; data: unknown; updated_at: string | null } | null;
const watchTable = (url: string, init?: RequestInit): Response => {
  const body = init?.body ? JSON.parse(String(init.body)) : null;
  if (init?.method === 'POST') { link = body; return reply([link], 201); }
  if (init?.method === 'DELETE') { link = null; return reply([]); }
  if (init?.method === 'PATCH') { if (!link || !url.includes(`key_hash=eq.${link.key_hash}&`)) return reply([]); Object.assign(link, body); return reply([link]); }
  return reply(link ? [link] : []);
};
let coming: Record<string, unknown> | null;
let taps: { id: string; date: string; data: unknown }[];
let pushed: { url: string; init: RequestInit | undefined }[];
let pushStatus: number;
const CLOCK = 'c'.repeat(64);
/** Only as much of PostgREST as the server asks for: `column=eq.value`, and rows merged by their key. */
const aheadTable = (url: string, init?: RequestInit): Response => {
  const body = init?.body ? JSON.parse(String(init.body)) : null;
  if (init?.method === 'POST') { coming = { days: {}, alarms: [], phones: [], next_at: null, push_keys: null, key_hash: null, code_hash: null, code_until: null, code_tries: 0, ...coming, ...body }; return reply([coming]); }
  const only = [...new URL(url).searchParams].filter(([k]) => k !== 'email');
  if (init?.method === 'PATCH') { if (!coming || only.some(([k, v]) => `eq.${coming![k]}` !== v)) return reply([]); Object.assign(coming, body); return reply([coming]); }
  return reply(coming ? [coming] : []);
};
const saidTable = (url: string, init?: RequestInit): Response => {
  if (init?.method === 'POST') { const rows = JSON.parse(String(init.body)) as typeof taps; taps = [...taps.filter((t) => !rows.some((r) => r.id === t.id)), ...rows]; return reply(rows); }
  if (init?.method === 'DELETE') taps = taps.filter((t) => !decodeURIComponent(url).includes(`"${t.id}"`));
  return reply(taps.map(({ data }) => ({ data })));
};
/** Reads the times and the id out of the question, as PostgREST would. */
const copiesTable = (url: string, init?: RequestInit): Response => {
  if (copyStatus !== 200) return reply({}, copyStatus);
  const q = new URL(url).searchParams;
  if (init?.method === 'POST') { const b = JSON.parse(String(init.body)); kept.push({ ...b, id: kept.length ? Math.max(...kept.map((c) => c.id)) + 1 : 1 }); return reply([{}], 201); }
  const [how, when] = [q.get('at')?.slice(0, 3), Date.parse(q.get('at')?.replace(/^\w+\./, '') ?? '')];
  const found = kept.filter((c) => (!q.has('id') || q.get('id') === `eq.${c.id}`) && (!how || (how === 'lt.' ? Date.parse(c.at) < when : Date.parse(c.at) >= when))).sort((a, b) => b.at.localeCompare(a.at));
  if (init?.method === 'DELETE') { expect(q.get('at')).toMatch(/^lt\./); expect(q.get('email')).toBe('eq.owner@example.com'); kept = kept.filter((c) => !found.includes(c)); }
  return reply(found);
};
let files: string[];
/** The private bucket of Supabase Storage. */
const storage = (url: string, init?: RequestInit): Response => {
  const path = url.split('/storage/v1/object')[1]!;
  const body = JSON.parse(String(init?.body));
  if (path === '/list/photos') return reply(files.filter((f) => f.startsWith(`${body.prefix}/`)).map((f) => ({ name: f.split('/')[1] })));
  if (path.startsWith('/upload/sign/')) return reply({ url: `${path}?token=t` });
  if (path.startsWith('/sign/')) return reply({ signedURL: `/object${path}?token=t` });
  if (path === '/move') { files = files.map((f) => (f === body.sourceKey ? body.destinationKey : f)); return reply({}); }
  if (init?.method === 'DELETE') { files = files.filter((f) => !body.prefixes.includes(f)); return reply([]); }
  files.push(path.replace('/photos/', '')); return reply({});
};
/** A Supabase, an OpenRouter and a Resend small enough to read. */
const world = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
  const url = String(input);
  calls.push({ url, init });
  if (url.endsWith('/auth/v1/user')) return user ? reply(user) : reply({}, 401);
  if (url.includes('/horizon_watch')) return watchTable(url, init);
  if (url.includes('/horizon_ahead')) return aheadTable(url, init);
  if (url.includes('/horizon_copies')) return copiesTable(url, init);
  if (url.includes('/horizon_said')) return saidTable(url, init);
  if (url.includes('/horizon_clock')) return reply([{ secret: CLOCK }]);
  if (url.startsWith('https://push.example')) { pushed.push({ url, init }); return new Response(null, { status: pushStatus }); }
  if (url.includes('/storage/')) return storage(url, init);
  if (url.includes('openrouter')) return reply({ choices: [{ finish_reason: 'stop', message: { content: '```json\n{"items":[]}\n```' } }] });
  if (url.includes('resend')) return reply({ id: '1' }, mailStatus);
  if (url.includes('select=mailed_version')) { if (init?.method === 'PATCH') Object.assign(row!, JSON.parse(String(init.body))); return reply(row ? [{ mailed_version: row.mailed_version ?? 0 }] : []); }
  if (init?.method === 'POST') { if (row) return reply({}, 409); const b = JSON.parse(String(init.body)); row = { version: b.version, data: b.data }; return reply([{ version: row.version }], 201); }
  if (init?.method === 'PATCH') { const at = Number(/version=eq\.(\d+)/.exec(url)?.[1]); if (row?.version !== at) return reply([]); const b = JSON.parse(String(init.body)); row = { version: b.version, data: b.data }; return reply([{ version: row.version }]); }
  return reply(row ? [row] : []);
};
const req = (method: string, body?: unknown, token: string | null = pass()) => new Request('https://x/api', { method, headers: token ? { authorization: `Bearer ${token}` } : {}, ...(body ? { body: JSON.stringify(body) } : {}) });
const good = { version: 1, days: {} };

beforeEach(() => {
  user = { email: 'Owner@example.com', email_confirmed_at: '2026-01-01' }; row = null; calls = []; files = []; link = null; coming = null; taps = []; pushed = []; pushStatus = 201; mailStatus = 200; kept = []; copyStatus = 200;
  vi.stubGlobal('fetch', world);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  for (const [k, v] of Object.entries({ SUPABASE_URL: 'https://db.example/', SUPABASE_PUBLISHABLE_KEY: 'pub', SUPABASE_SECRET_KEY: 'sb_secret_1', ADMIN_EMAIL: 'owner@example.com', OPENROUTER_API_KEY: 'or', RESEND_API_KEY: 're', CRON_SECRET: 'a'.repeat(32) })) vi.stubEnv(k, v);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

const doors = { read: () => save.GET(req('GET')), write: () => save.PUT(req('PUT', { base: 0, data: good })), ask: () => ai.POST(req('POST', { input: 'egg' })), pictures: () => photos.POST(req('POST', { act: 'list' })), counted: () => watch.GET(req('GET')), pair: () => watch.POST(req('POST', { act: 'pair' })), coming: () => ahead.GET(req('GET')), code: () => ahead.POST(req('POST', { act: 'code' })), plan: () => ahead.PUT(req('PUT', { days: {} })), copies: () => copies.GET(req('GET')), goBack: () => copies.POST(req('POST', { id: 1 })) };
const all = async () => Promise.all(Object.values(doors).map(async (go) => (await go()).status));
const reachedOnlyTheLogin = () => expect(calls.filter((c) => !c.url.endsWith('/auth/v1/user'))).toEqual([]);

test('only ADMIN_EMAIL gets past any door', async () => {
  expect(await all()).not.toContain(403);
  calls = [];
  for (const other of [{ email: 'someone@example.com', email_confirmed_at: 'x' }, { email: 'owner@example.com', email_confirmed_at: null }, { email_confirmed_at: 'x' }]) { user = other; expect(await all()).toEqual(Array(11).fill(403)); }
  user = null;
  expect(await all()).toEqual(Array(11).fill(401));
  reachedOnlyTheLogin();
});
test('without ADMIN_EMAIL nobody gets in, and neither does a password or a missing token', async () => {
  vi.stubEnv('ADMIN_EMAIL', '');
  user = { email: '', email_confirmed_at: 'x' };
  expect(await all()).toEqual(Array(11).fill(503));
  vi.stubEnv('ADMIN_EMAIL', 'owner@example.com');
  user = { email: 'owner@example.com', email_confirmed_at: 'x' };
  expect([(await save.GET(req('GET', undefined, pass('password')))).status, (await save.GET(req('GET', undefined, 'junk'))).status, (await save.GET(req('GET', undefined, null))).status]).toEqual([403, 403, 401]);
  reachedOnlyTheLogin();
});
test('a save never writes over one it has not seen', async () => {
  const put = async (base: number, data: unknown) => { const r = await save.PUT(req('PUT', { base, data })); return [r.status, await r.json()]; };
  vi.stubEnv('OWNER_JSON', JSON.stringify(MINE));
  expect(await (await save.GET(req('GET'))).json()).toMatchObject({ version: 0, data: null, mine: { names: {}, care: {}, words: {} } });
  expect(await put(0, good)).toEqual([200, { version: 1 }]);
  expect(await put(1, { ...good, split: 'upper' })).toEqual([200, { version: 2 }]);
  expect(await put(1, good)).toEqual([409, { version: 2, data: { ...good, split: 'upper' } }]);
  expect(await put(0, good)).toEqual([409, { version: 2, data: { ...good, split: 'upper' } }]);
  expect([(await put(2, { days: {} }))[0], (await put(-1, good))[0]]).toEqual([400, 400]);
  const sent = calls.find((c) => c.url.includes('/rest/'))!;
  expect(new Headers(sent.init?.headers).get('authorization')).toBeNull();
  expect(sent.url).toContain('https://db.example/rest/v1/horizon_saves');
});
test('photos are signed for, renamed and removed with a mark, and strange names are refused', async () => {
  const say = async (body: unknown) => { const r = await photos.POST(req('POST', body)); return [r.status, await r.json()]; };
  const [a, b] = ['2026-12-01_front_abcdef12', '2026-12-28_back_abcdef34'];
  files = [`shots/${a}`, `shots/${b}`, 'shots/.emptyFolderPlaceholder'];
  expect(await say({ act: 'list' })).toEqual([200, { shots: [a, b], gone: [] }]);
  expect((await say({ act: 'up', name: '2026-12-16_right_abcdef99' }))[0]).toBe(200);
  expect(await say({ act: 'up', name: a })).toEqual([200, { url: `/upload/sign/photos/shots/${a}?token=t` }]);
  expect(await say({ act: 'down', name: a })).toEqual([200, { url: `/object/sign/photos/shots/${a}?token=t` }]);
  await say({ act: 'move', name: a, to: '2026-11-30_front_abcdef12' });
  await say({ act: 'remove', id: 'abcdef12' });
  expect(await say({ act: 'list' })).toEqual([200, { shots: [b], gone: ['abcdef12'] }]);
  await say({ act: 'clear' });
  expect(await say({ act: 'list' })).toEqual([200, { shots: [], gone: ['abcdef12', 'abcdef34'] }]);
  for (const bad of [{ act: 'up', name: '../saves' }, { act: 'down', name: `${a}/../x` }, { act: 'move', name: a, to: 'x' }, { act: 'remove', id: '*' }, {}]) expect((await say(bad))[0]).toBe(400);
});
test('the key of the watch app only hands over watch data, and the newest key is the only one', async () => {
  const pair = async () => (await (await watch.POST(req('POST', { act: 'pair' }))).json()).key as string;
  const hand = async (key: string, body: unknown) => (await watch.PUT(req('PUT', body, key))).status;
  const [old, key] = [await pair(), await pair()];
  expect(link?.key_hash).not.toContain(key);
  const sleep = { id: 's', start: 1, end: 2 };
  const sent = { sleeps: [sleep, { id: 'x', start: 3, end: 1 }], workouts: [{ id: 'r', start: 1, end: 9, kind: 'swim', km: 2, bpm: 'x', more: 1 }], steps: [{ date: '2026-12-16', count: 80.4 }, { date: 'no', count: 1 }], weights: [{ at: 5, kg: 66.42 }, { at: 6, kg: 'x' }], phone: 1, other: 1 };
  expect([await hand(old, sent), await hand('hw_short', sent), await hand(pass(), sent)]).toEqual([401, 401, 401]);
  expect((await (await watch.GET(req('GET'))).json())).toEqual({ paired: true, at: null, data: null });
  expect(await hand(key, sent)).toBe(200);
  const got = await (await watch.GET(req('GET'))).json();
  expect(got.data).toEqual({ sleeps: [sleep], workouts: [{ id: 'r', start: 1, end: 9, kind: 'other', km: 2 }], steps: [{ date: '2026-12-16', count: 80 }], weights: [{ at: 5, kg: 66.42 }], phone: 1 });
  user = null;
  expect((await save.GET(req('GET', undefined, key))).status).toBe(401);
  user = { email: 'owner@example.com', email_confirmed_at: 'x' };
  await watch.POST(req('POST', { act: 'unpair' }));
  expect(await hand(key, sent)).toBe(401);
});
test('the AI answers with plain data and refuses strange pictures', async () => {
  expect(await (await ai.POST(req('POST', { input: 'egg', schema: {}, images: ['data:image/jpeg;base64,AAAA'] }))).json()).toEqual({ answer: { items: [] } });
  expect((await ai.POST(req('POST', { input: 'egg', images: ['https://elsewhere/x.png'] }))).status).toBe(400);
});
test('the clock of Vercel mails on Sundays only, to ADMIN_EMAIL only', async () => {
  const cron = (token: string) => backup.GET(req('GET', undefined, token));
  const mails = () => calls.filter((c) => c.url.includes('resend') && String(c.init?.body).includes('horizon, backup'));
  row = { version: 3, data: good };
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-01-02T09:00:00Z'));
  expect(await (await cron('a'.repeat(32))).json()).toMatchObject({ sent: false });
  vi.setSystemTime(new Date('2027-01-03T09:00:00Z'));
  expect((await cron('b'.repeat(32))).status).toBe(401);
  expect(mails()).toHaveLength(0);
  expect(await (await cron('a'.repeat(32))).json()).toMatchObject({ sent: true });
  const mail = JSON.parse(String(mails()[0]!.init?.body));
  expect(mail.to).toEqual(['owner@example.com']);
  expect(JSON.parse(Buffer.from(mail.attachments[0].content, 'base64').toString())).toEqual(good);
  // Filters in a mailbox go by this subject.
  expect(mail.subject).toBe('horizon, backup 2027-01-03');
  expect(mail.html).toContain(`cid:${mail.attachments[1].content_id}`);
  // Nothing new since that email, so no other one, until something changes. One that failed goes out the next Sunday, even with nothing newer.
  const sunday = async (day: string) => { vi.setSystemTime(new Date(`${day}T09:40:00Z`)); const r = await cron('a'.repeat(32)); return [r.status, (await r.json()).sent]; };
  expect(await sunday('2027-01-10')).toEqual([200, false]);
  row.version = 4;
  mailStatus = 500;
  expect(await sunday('2027-01-17')).toEqual([502, undefined]);
  mailStatus = 200;
  expect(await sunday('2027-01-24')).toEqual([200, true]);
  expect(await sunday('2027-01-31')).toEqual([200, false]);
  expect(mails()).toHaveLength(3);
  vi.stubEnv('CRON_SECRET', '');
  expect((await cron('')).status).toBe(401);
});
test('each day keeps a copy when something changed, for 14 days, and the email does not wait for it', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const morning = async (day: string) => { vi.setSystemTime(new Date(`${day}T09:00:00Z`)); return (await backup.GET(req('GET', undefined, 'a'.repeat(32)))).status; };
  const had = () => kept.map((c) => [c.version, c.at.slice(0, 10)]);
  expect(await morning('2027-01-04')).toBe(200);
  expect(kept).toEqual([]);
  row = { version: 1, data: good };
  await morning('2027-01-05'); await morning('2027-01-06');
  expect(had()).toEqual([[1, '2027-01-05']]);
  row.version = 2;
  await morning('2027-01-07');
  row.version = 3;
  await morning('2027-01-19');
  expect(had()).toEqual([[1, '2027-01-05'], [2, '2027-01-07'], [3, '2027-01-19']]);
  await morning('2027-01-20');
  expect(had()).toEqual([[2, '2027-01-07'], [3, '2027-01-19']]);
  // Nobody touched it for months, and there is still a copy.
  await morning('2027-04-05');
  expect(had()).toEqual([[3, '2027-04-05']]);
  row.version = 4; copyStatus = 500; calls = [];
  expect(await morning('2027-04-11')).toBe(502);
  const subjects = () => calls.filter((c) => c.url.includes('resend')).map((c) => JSON.parse(String(c.init!.body)).subject);
  expect(subjects()).toEqual(['horizon, backup 2027-04-11', 'horizon needs a look, Apr 11, 2027']);
  copyStatus = 200; mailStatus = 500; row.version = 5;
  expect(await morning('2027-04-18')).toBe(502);
  expect(had()).toEqual([[3, '2027-04-05'], [5, '2027-04-18']]);
  expect(kept[0]!.counts).toEqual(countsOf(good));
  // On a day without a weekly email the failure is told too, and a good day says nothing.
  mailStatus = 200; copyStatus = 500; calls = []; row.version = 6;
  expect(await morning('2027-04-20')).toBe(502);
  expect(subjects()).toEqual(['horizon needs a look, Apr 20, 2027']);
  copyStatus = 200; calls = [];
  expect(await morning('2027-04-21')).toBe(200);
  expect(subjects()).toEqual([]);
});
test('going back to a copy keeps the save as it was first, and changes nothing by itself', async () => {
  const old = { ...good, split: 'old' };
  kept = [{ id: 7, version: 1, data: old, at: new Date(Date.now() - 86_400_000).toISOString() }];
  row = { version: 2, data: good };
  expect(await (await copies.GET(req('GET'))).json()).toMatchObject({ copies: [{ id: 7 }] });
  const file = async (id: string) => { const r = await copies.GET(new Request(`https://x/api/copies?id=${id}`, { headers: { authorization: `Bearer ${pass()}` } })); return [r.status, (await r.json()).data]; };
  expect([await file('7'), await file('8'), await file('7&email=x'), await file('eq.7')]).toEqual([[200, old], [404, undefined], [200, old], [404, undefined]]);
  for (const id of [8, '7', null]) expect((await copies.POST(req('POST', { id }))).status).toBe(404);
  expect(kept).toHaveLength(1);
  expect(await (await copies.POST(req('POST', { id: 7 }))).json()).toEqual({ data: old });
  expect(kept.map((c) => c.version)).toEqual([1, 2]);
  expect(row).toEqual({ version: 2, data: good });
});

const phoneKeys = () => { const k = createECDH('prime256v1'); k.generateKeys(); return { p256dh: k.getPublicKey().toString('base64url'), auth: randomBytes(16).toString('base64url') }; };
const aDay = { water: 500, goal: 2750, cans: 1, mostCans: 5, canMg: 80, rest: 60, lift: 'Upper', meds: [{ id: 'm', name: 'Omega-3', time: '13:00', taken: false }] };
const pairWrist = async (): Promise<string> => {
  const { code } = await (await ahead.POST(req('POST', { act: 'code' }))).json();
  return (await (await wrist.POST(req('POST', { code }, null))).json()).key;
};
test('the watch gets in with a code that works once, for ten minutes and five tries', async () => {
  const code = async (): Promise<string> => (await (await ahead.POST(req('POST', { act: 'code' }))).json()).code;
  const type = async (c: unknown) => (await wrist.POST(req('POST', { code: c }, null))).status;
  expect([await type('123456'), await type('12'), await type(null)]).toEqual([401, 401, 401]);
  const first = await code();
  expect(first).toMatch(/^\d{6}$/);
  expect(JSON.stringify(coming)).not.toContain(first);
  const wrong = first === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i++) expect(await type(wrong)).toBe(401);
  expect(await type(first)).toBe(401);
  // Many tries at the same moment are counted one by one.
  const second = await code();
  const other = second === '000000' ? '000001' : '000000';
  await Promise.all(Array.from({ length: 20 }, () => type(other)));
  expect(coming!.code_tries).toBeLessThanOrEqual(5);
  const third = await code();
  vi.useFakeTimers({ now: Date.now() + 11 * 60_000 });
  expect(await type(third)).toBe(401);
  vi.useRealTimers();
  const fourth = await code();
  expect([await type(fourth), await type(fourth)]).toEqual([200, 401]);
});
test('what is tapped on the watch reaches the phone once, and a stranger gets nothing', async () => {
  const key = await pairWrist();
  await ahead.PUT(req('PUT', { days: { '2026-12-16': aDay, '2026-12-17': { ...aDay, water: 0, cans: 0 } } }));
  const said = [{ id: 'tap-00000001', date: '2026-12-16', what: 'water', ml: 250 }, { id: 'tap-00000002', date: '2026-12-16', what: 'can', clock: '09:10' }, { id: 'tap-00000003', date: '2026-12-16', what: 'med', med: 'm', on: true }, { id: 'tap-00000004', date: '2026-12-16', what: 'water', ml: 9e9 }, { id: 'x' }, 7];
  const tell = () => wrist.PUT(req('PUT', { date: '2026-12-16', said }, key));
  await tell();
  const { days } = await (await tell()).json();
  expect(days['2026-12-16']).toMatchObject({ water: 750, cans: 2, meds: [{ taken: true }] });
  expect(days['2026-12-17']).toMatchObject({ water: 0, meds: [{ taken: false }] });
  const got = await (await ahead.GET(req('GET'))).json();
  expect(got.said.map((s: { id: string }) => s.id)).toEqual(['tap-00000001', 'tap-00000002', 'tap-00000003']);
  await ahead.PUT(req('PUT', { days: { '2026-12-16': { ...aDay, water: 750 } }, taken: ['tap-00000001', 'tap-00000002', 'tap-00000003', '") or 1'] }));
  expect((await (await ahead.GET(req('GET'))).json()).said).toEqual([]);
  expect((await wrist.PUT(req('PUT', { date: '2026-12-16' }, `hr_${'a'.repeat(43)}`))).status).toBe(401);
  await ahead.POST(req('POST', { act: 'unpair' }));
  expect((await tell()).status).toBe(401);
});
test('sets and cardio done on the watch show there at once, in the order they were done', async () => {
  const key = await pairWrist();
  const date = '2026-12-16';
  const sets = [{ ex: 'u1a', name: 'French Press', n: 0, of: 3, kg: 7.25, reps: 12, done: false }, { ex: '"; drop', name: 'x', n: 0, of: 3, kg: 1, reps: 1, done: false }];
  const cardio = { slot: 'day2', week: 1, on: 'Treadmill', done: false, parts: [{ name: 'Walk', sec: 300, fast: false, n: 0, of: 0 }] };
  await ahead.PUT(req('PUT', { days: { [date]: { ...aDay, split: 'upper', sets, cardio } } }));
  const base = { date, what: 'set', split: 'upper', ex: 'u1a', n: 0, kg: 7.5, reps: 10 };
  const said = [{ ...base, id: 'tap-00000002', at: 2000, on: true }, { ...base, id: 'tap-00000001', at: 1000, on: false }, { id: 'tap-00000003', date, at: 3000, what: 'cardio', slot: 'day2', week: 1, secs: [300, 'x', 9e9] }];
  const { days } = await (await wrist.PUT(req('PUT', { date, said }, key))).json();
  expect(days[date].sets).toEqual([{ ...sets[0], kg: 7.5, reps: 10, done: true }]);
  expect(days[date].cardio).toEqual({ ...cardio, done: true });
  expect((await (await ahead.GET(req('GET'))).json()).said.find((s: { what: string }) => s.what === 'cardio')).toMatchObject({ secs: [300, 0, 7200], at: 3000 });
  // A day the phone never told about has no training of another day.
  expect((await (await wrist.PUT(req('PUT', { date: '2027-06-01' }, key))).json()).days['2027-06-01']).not.toHaveProperty('sets');
});
test('a due reminder is sent once, unless it is already done or too old', async () => {
  const { pushKey } = await (await ahead.GET(req('GET'))).json();
  expect(pushKey).toMatch(/^[\w-]{80,}$/);
  const now = Date.now();
  const phone = { endpoint: 'https://push.example/1', keys: phoneKeys() };
  const alarm = (at: number, more = {}) => ({ at, date: '2026-12-16', title: 'Omega-3', body: '13:00', ...more });
  const plan = (alarms: unknown[], day = aDay) => ahead.PUT(req('PUT', { days: { '2026-12-16': day }, alarms, phone }));
  const ring = async (secret = CLOCK) => { const r = await remind.POST(req('POST', {}, secret)); return [r.status, (await r.json()).sent]; };
  expect(await ring('d'.repeat(64))).toEqual([401, undefined]);
  await plan([alarm(now - 1000, { med: 'm' }), alarm(now - 1000, { ml: 500 }), alarm(now - 1000, { ml: 750 }), alarm(now - 40 * 60_000), alarm(now + 60_000)]);
  expect(await ring()).toEqual([200, 2]);
  expect(new Headers(pushed[0]!.init!.headers).get('content-encoding')).toBe('aes128gcm');
  expect(coming).toMatchObject({ next_at: new Date(now + 60_000).toISOString() });
  expect(await ring()).toEqual([200, 0]);
  // The phone saving again in the very minute does not lose it.
  await plan([alarm(now - 1000, { med: 'm' })]);
  await plan([]);
  expect(await ring()).toEqual([200, 1]);
  // Taken on the watch, and the phone has not heard of it yet.
  taps = [{ id: 't', date: '2026-12-16', data: { id: 't', date: '2026-12-16', what: 'med', med: 'm', on: true } }];
  await plan([alarm(now - 1000, { med: 'm' })]);
  expect(await ring()).toEqual([200, 0]);
  // A test goes out at once, and tells when the clock has stopped calling.
  const test = async () => (await ahead.POST(req('POST', { act: 'test', title: 'horizon', body: 'x' }))).json();
  await plan([alarm(now + 60_000)]);
  expect(await test()).toEqual({ phones: 1, sent: 1, stuck: false });
  await plan([alarm(now - 5 * 60_000)]);
  expect(await test()).toEqual({ phones: 1, sent: 1, stuck: true });
  // A phone that is gone is forgotten.
  pushStatus = 410;
  await plan([alarm(now - 1000)]);
  await ring();
  expect(coming!.phones).toEqual([]);
  await ahead.PUT(req('PUT', { days: { '2026-12-16': aDay }, phone: { ...phone, endpoint: 'http://10.0.0.1/' } }));
  expect(coming!.phones).toEqual([]);
});
test('the backup email counts what the file holds and says no number about the body', () => {
  const days = { a: { sleep: {}, meals: { Lunch: [1], Dinner: [] }, weightKg: 71.3, cardio: [{}], lifts: { upper: { sets: { x: [{ done: false }] } } } }, b: { meals: { Lunch: [1], Snack: [1] }, lifts: { lower: { sets: { x: [{ done: false }, { done: true }] } } } } };
  expect(countsOf({ days })).toEqual({ days: 2, nights: 1, meals: 3, lifts: 1, cardio: 1, weights: 1 });
  expect([countsOf(null).days, countsOf({ days: { a: { meals: 3, lifts: null } } }).meals]).toEqual([0, 0]);
  // A mailbox filter files the weekly email by `horizon, backup`. An alarm must not go the same way.
  for (const pt of [false, true]) { const { subject, html, text } = alarmOf(['read', 'copy', 'mail'], '2027-01-04', pt); expect(subject).not.toMatch(/backup/i); expect(html).toContain('cid:horizon-icon'); expect(text.split('\n')).toHaveLength(6); }
  const [en, pt] = [mailOf({ days }, '2027-01-03', false), mailOf({ days }, '2027-01-03', true)];
  expect(en.html).toContain('Your backup is attached');
  expect(pt.html).toContain('Seu backup está em anexo');
  expect(en.html + en.text).not.toContain('71');
  for (const x of ['>2</div>', '>days<', '>night<', '>workout<', '>weigh-in<']) expect(en.html).toContain(x);
  expect(pt.html).toContain('>pesagem<');
});
