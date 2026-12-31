import { keepCopy, listCopies, readCopy } from './_copies.js';
import { guarded, json, readSaved, refuse } from './_lib.js';

/** The days there is a copy of. With `?id=`, one of them, to keep as a file. */
export const GET = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const id = new URL(request.url).searchParams.get('id');
  if (id === null) return json({ copies: await listCopies() });
  const data = /^\d{1,15}$/.test(id) ? await readCopy(Number(id)) : null;
  return data ? json({ data }) : json({ error: 'no such copy' }, 404);
});
/** One copy, for the app to go back to. The save as it stands is copied first, so going back can be undone. Nothing else changes here: the app saves it like any other change. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const { id } = (await request.json().catch(() => null) ?? {}) as { id?: unknown };
  const data = Number.isSafeInteger(id) ? await readCopy(id as number) : null;
  if (!data) return json({ error: 'no such copy' }, 404);
  await keepCopy(await readSaved());
  return json({ data });
});
