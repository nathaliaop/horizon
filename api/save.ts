import { mine, mineIs } from './_mine.js';
import { guarded, json, readSaved, refuse, writeSaved } from './_lib.js';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Their save, as it is in the cloud, and what the app only shows to them. */
export const GET = (request: Request): Promise<Response> => guarded(async () => (await refuse(request)) ?? json({ ...await readSaved(), mine: mine(), mineIs: mineIs() }));
/** Saves over the version they had. When another device was faster, answers with what that one saved. */
export const PUT = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const body: unknown = await request.json().catch(() => null);
  if (!isObj(body) || !Number.isSafeInteger(body.base) || Number(body.base) < 0 || !isObj(body.data) || body.data.version !== 1 || !isObj(body.data.days)) return json({ error: 'not a save' }, 400);
  const version = await writeSaved(Number(body.base), body.data);
  return version === null ? json(await readSaved(), 409) : json({ version });
});
