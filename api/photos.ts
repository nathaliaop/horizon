import { guarded, json, refuse, supabase } from './_lib.js';

/** A file is called by its day, its view and its id, so that the list says everything. */
const NAME = /^\d{4}-\d{2}-\d{2}_(front|side|right|back|meal)_[a-z0-9]{6,24}$/;
const ID = /^[a-z0-9]{6,24}$/;
const LINK_SEC = 600;
const PAGE = 1000;

const storage = async (path: string, body: unknown, method = 'POST', headers: Record<string, string> = {}): Promise<unknown> => {
  const answer = await supabase(`/storage/v1/object${path}`, { method, headers, body: JSON.stringify(body) });
  if (!answer.ok) throw new Error(`Supabase Storage answered ${answer.status}`);
  return answer.json();
};
const inside = async (folder: 'shots' | 'gone', fits: RegExp): Promise<string[]> => {
  const names: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = await storage('/list/photos', { prefix: folder, limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } }) as { name: string }[];
    names.push(...page.map((x) => x.name).filter((n) => fits.test(n)));
    if (page.length < PAGE) return names;
  }
};
/** The mark is left first: it is what tells the other devices that a missing file was removed and not lost. */
const remove = async (which: (name: string) => boolean): Promise<void> => {
  const names = (await inside('shots', NAME)).filter(which);
  for (const n of names) await storage(`/photos/gone/${n.split('_')[2]}`, {}, 'POST', { 'x-upsert': 'true' });
  if (names.length) await storage('/photos', { prefixes: names.map((n) => `shots/${n}`) }, 'DELETE');
};

/** Progress photos and photos of meals. The files themselves go straight between the phone and Supabase, because Vercel stops at 4.5 MB. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const { act, name, to, id } = (await request.json().catch(() => null) ?? {}) as Record<string, unknown>;
  const named = (v: unknown): v is string => typeof v === 'string' && NAME.test(v);
  if (act === 'list') return json({ shots: await inside('shots', NAME), gone: await inside('gone', ID) });
  if (act === 'up' && named(name)) return json(await storage(`/upload/sign/photos/shots/${name}`, {}, 'POST', { 'x-upsert': 'true' }));
  if (act === 'down' && named(name)) return json({ url: (await storage(`/sign/photos/shots/${name}`, { expiresIn: LINK_SEC }) as { signedURL: string }).signedURL });
  if (act === 'move' && named(name) && named(to)) return json(await storage('/move', { bucketId: 'photos', sourceKey: `shots/${name}`, destinationKey: `shots/${to}` }));
  if (act === 'remove' && typeof id === 'string' && ID.test(id)) { await remove((n) => n.endsWith(`_${id}`)); return json({}); }
  if (act === 'clear') { await remove(() => true); return json({}); }
  return json({ error: 'not understood' }, 400);
});
