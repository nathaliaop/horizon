import type { GoTrueClient } from '@supabase/auth-js';
import type { SampleApi } from './host';
import { shrink } from './pictures';

let opening: Promise<GoTrueClient> | null = null;
const auth = () => (opening ??= import('@supabase/auth-js').then(({ AuthClient }) => new AuthClient({
  url: `${__SUPABASE_URL__}/auth/v1`, headers: { apikey: __SUPABASE_KEY__ }, storageKey: 'horizon.auth', flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true,
})));
const here = () => `${location.origin}${location.pathname}`;
/** Whether someone is coming back from Google or from the email, or was here before. */
export const mayBeIn = (): boolean => { try { return /[?&]code=/.test(location.search) || localStorage.getItem('horizon.auth') !== null; } catch { return false; } };
/** Google or the link said no. The words of the error leave the address. */
export const cameBackWithError = (): boolean => {
  const failed = /[?#&]error(_code)?=/.test(location.search + location.hash);
  if (failed) history.replaceState(null, '', location.pathname);
  return failed;
};
export const withGoogle = async (): Promise<boolean> => !(await (await auth()).signInWithOAuth({ provider: 'google', options: { redirectTo: here(), queryParams: { prompt: 'select_account' } } })).error;
export const withLink = async (email: string): Promise<boolean> => !(await (await auth()).signInWithOtp({ email, options: { emailRedirectTo: here() } })).error;
export const signOutHere = async (): Promise<void> => { await (await auth()).signOut({ scope: 'local' }).catch(() => undefined); };

/** The pass for the server, `out` when there is none, `offline` when it could not be renewed right now. */
const pass = async (): Promise<{ token: string } | 'out' | 'offline'> => {
  try {
    const { data, error } = await (await auth()).getSession();
    if (data.session) return { token: data.session.access_token };
    return error?.name === 'AuthRetryableFetchError' ? 'offline' : 'out';
  } catch { return 'offline'; }
};
export type Answer = { ok: true; status: 200 | 409; body: unknown } | { ok: false; why: 'out' | 'refused' | 'offline' | 'failed' | 'slow' };
/** Asks the server of the app something, as whoever is signed in. */
export const ask = async (path: 'save' | 'ai' | 'photos' | 'watch' | 'ahead' | 'copies' | `copies?id=${number}`, method: 'GET' | 'PUT' | 'POST', body?: unknown): Promise<Answer> => {
  const mine = await pass();
  if (typeof mine === 'string') return { ok: false, why: mine };
  try {
    const got = await fetch(`./api/${path}`, { method, headers: { authorization: `Bearer ${mine.token}`, ...(body === undefined ? {} : { 'content-type': 'application/json' }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    if (got.status === 401) return { ok: false, why: 'out' };
    if (got.status === 403) return { ok: false, why: 'refused' };
    if (got.status === 504) return { ok: false, why: 'slow' };
    if (got.status !== 200 && got.status !== 409) return { ok: false, why: 'failed' };
    return { ok: true, status: got.status, body: await got.json() };
  } catch { return { ok: false, why: 'offline' }; }
};

/** Files go straight to Supabase and back, through links that the server signed and that expire. */
export const storageFile = {
  put: async (link: string, blob: Blob): Promise<void> => {
    const form = new FormData();
    form.append('cacheControl', '3600');
    form.append('', blob);
    const got = await fetch(`${__SUPABASE_URL__}/storage/v1${link}`, { method: 'PUT', headers: { apikey: __SUPABASE_KEY__, 'x-upsert': 'true' }, body: form });
    if (!got.ok) throw new Error('failed');
  },
  get: async (link: string): Promise<Blob> => {
    const got = await fetch(`${__SUPABASE_URL__}/storage/v1${link}`);
    if (!got.ok) throw new Error('failed');
    return got.blob();
  },
};

const dataUrl = (blob: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error ?? new Error('picture')); r.readAsDataURL(blob); });
/** Vercel takes 4.5 MB in one go, and pictures grow by a third on the way. */
const ROOM = 3_000_000;
/** The AI behind the login. */
export const serverApi = (): SampleApi => ({
  limits: async () => ({ images: true }),
  json: async (input, { images = [], schema } = {}) => {
    const small = images.reduce((n, b) => n + b.size, 0) > ROOM ? await Promise.all(images.map((b) => shrink(b, 1100))) : images;
    const got = await ask('ai', 'POST', { input, schema, images: await Promise.all(small.map(dataUrl)) });
    if (!got.ok) throw new Error(got.why);
    return (got.body as { answer: unknown }).answer;
  },
});
