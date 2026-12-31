/**
 * What belongs to the owner and must not be in the public code: names for the people of the story, a care routine, a race
 * and why to do all this. It is in the variable `ADMIN_JSON` of the server, and only `save.ts` sends it, after the login.
 * Its shape is `Mine` in `src/domain/mine.ts`. Goals, meds and measures are not here: they are in the save.
 */
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const parsed = (text: string): unknown => { try { return JSON.parse(text); } catch { return undefined; } };
/** The variable as it was pasted: under a name written a little differently, in quotes, or with lines broken by the copy. */
const pasted = (): string => {
  const { ADMIN_JSON, ...rest } = process.env;
  return (ADMIN_JSON || Object.entries(rest).find(([name, value]) => value && /^(admin|owner)[_-]?json$/i.test(name))?.[1] || '').trim();
};
const readMine = (text: string): unknown => {
  const bare = text.replace(/^\s*\w+\s*=\s*(?=['"{])/, '').replace(/^(['"`])([\s\S]*)\1$/, '$2');
  for (const way of [text, bare, bare.replace(/\s*[\r\n]+\s*/g, ' '), bare.replace(/\\"/g, '"')]) {
    const got = parsed(way);
    const value = typeof got === 'string' ? parsed(got) : got;
    if (isObj(value)) return value;
  }
  return null;
};
export const mine = (): unknown => readMine(pasted());
/** Said in Settings, so a variable that is not there or cannot be read is not a mystery. */
export const mineIs = (): 'ok' | 'missing' | 'unreadable' => (mine() ? 'ok' : pasted() ? 'unreadable' : 'missing');
