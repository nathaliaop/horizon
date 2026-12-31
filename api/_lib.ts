/** What every address of the server shares. The leading underscore keeps this file from becoming an address itself. */
export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export const env = (name: string): string => process.env[name]?.trim().replace(/\/$/, '') ?? '';
export const adminEmail = (): string => env('ADMIN_EMAIL').toLowerCase();

/** How the person got in, as written in the token. Read only after Supabase has said that the token is good. */
const waysIn = (token: string): string[] => {
  try {
    const { amr } = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()) as { amr?: ({ method?: string } | string)[] };
    return (amr ?? []).map((x) => (typeof x === 'string' ? x : x.method ?? ''));
  } catch { return ['password']; }
};
/**
 * Lets only ADMIN_EMAIL through, and nobody at all while it is empty. Returns the refusal, or null when all is well.
 * Google and the email link both prove who owns the address. A password would not, so it is never enough.
 */
export const refuse = async (request: Request): Promise<Response | null> => {
  const [url, key, admin] = [env('SUPABASE_URL'), env('SUPABASE_PUBLISHABLE_KEY'), adminEmail()];
  if (!url || !key || !admin) return json({ error: 'not set up' }, 503);
  const token = /^Bearer (.+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!token) return json({ error: 'signed out' }, 401);
  const answer = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, authorization: `Bearer ${token}` } }).catch(() => null);
  if (!answer || answer.status >= 500 || answer.status === 429) return json({ error: 'login unavailable' }, 502);
  if (!answer.ok) return json({ error: 'signed out' }, 401);
  const user = await answer.json() as { email?: string; email_confirmed_at?: string | null };
  const theirs = !!user.email_confirmed_at && user.email?.toLowerCase() === admin && !waysIn(token).includes('password');
  return theirs ? null : json({ error: 'not allowed' }, 403);
};

export interface Saved { version: number; data: unknown }
const NOTHING: Saved = { version: 0, data: null };
/** Asks Supabase with the key that opens everything. It never leaves the server. */
export const supabase = async (path: string, init: RequestInit & { headers?: Record<string, string> } = {}): Promise<Response> => {
  const key = env('SUPABASE_SECRET_KEY');
  if (!key) throw new Error('SUPABASE_SECRET_KEY is missing');
  // The older service_role key is a token and has to be sent as one. The newer sb_secret one must not be.
  const legacy = key.startsWith('eyJ') ? { authorization: `Bearer ${key}` } : {};
  return fetch(`${env('SUPABASE_URL')}${path}`, { ...init, headers: { apikey: key, ...legacy, 'content-type': 'application/json', ...init.headers } });
};
const table = (query: string, init: { method?: string; body?: string } = {}) => supabase(`/rest/v1/horizon_saves${query}`, { ...init, headers: { prefer: 'return=representation' } });
const mine = () => `email=eq.${encodeURIComponent(adminEmail())}`;
export const readSaved = async (): Promise<Saved> => {
  const answer = await table(`?${mine()}&select=version,data`);
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return (await answer.json() as Saved[])[0] ?? NOTHING;
};
/** The version that the last backup email had. It is noted only after an email went out, so one that failed goes out the next time. */
export const readMailed = async (): Promise<number> => {
  const answer = await table(`?${mine()}&select=mailed_version`);
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return (await answer.json() as { mailed_version: number }[])[0]?.mailed_version ?? 0;
};
export const writeMailed = async (version: number): Promise<void> => {
  const answer = await table(`?${mine()}&select=mailed_version`, { method: 'PATCH', body: JSON.stringify({ mailed_version: version }) });
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
};
/** Writes only over the version the device knew. Null means that another device saved in between. */
export const writeSaved = async (base: number, data: unknown): Promise<number | null> => {
  const row = { version: base + 1, data, updated_at: new Date().toISOString() };
  const answer = base === 0
    ? await table('?select=version', { method: 'POST', body: JSON.stringify({ email: adminEmail(), ...row }) })
    : await table(`?${mine()}&version=eq.${base}&select=version`, { method: 'PATCH', body: JSON.stringify(row) });
  if (answer.status === 409) return null;
  if (!answer.ok) throw new Error(`Supabase answered ${answer.status}`);
  return (await answer.json() as { version: number }[])[0]?.version ?? null;
};
/** Turns a failure into an answer, and keeps its reason in the log of the server. */
export const guarded = async (work: () => Promise<Response>): Promise<Response> => {
  try { return await work(); } catch (e) { console.error(e instanceof Error ? e.message : 'failed'); return json({ error: 'failed' }, 502); }
};
