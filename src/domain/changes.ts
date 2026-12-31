/** One thing that changed, and the moment it did. Nothing in the app shows these: they are kept so later questions can be answered. */
export interface Change { at: number; what: string; from?: unknown; to?: unknown }
type Bag = Record<string, unknown>;

const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v);
const withIds = (v: unknown): v is Bag[] => Array.isArray(v) && v.length > 0 && v.every((x) => isBag(x) && typeof x.id === 'string');
const words = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const byId = (v: readonly Bag[]): Bag => Object.fromEntries(v.map((x) => [x.id as string, x]));
/** Every new day copies the goals of the moment. The goals themselves are logged when they change. */
const COPY = /^days\.[^.]+\.targets/;

/** What an action did, field by field: `days.2026-12-27.waterMl` from 500 to 750. Lists say what came in and what went out. */
export const changesBetween = (from: unknown, to: unknown, at: number, what = ''): Change[] => {
  if (Object.is(from, to) || COPY.test(what)) return [];
  if (isBag(to) || isBag(from)) {
    const [a, b] = [isBag(from) ? from : {}, isBag(to) ? to : {}];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => changesBetween(a[k], b[k], at, what ? `${what}.${k}` : k));
  }
  const [a, b] = [from ?? [], to ?? []];
  if (withIds(a) || withIds(b)) return changesBetween(byId(a as Bag[]), byId(b as Bag[]), at, what);
  if (words(a) && words(b)) {
    const gone = a.filter((x) => !b.includes(x));
    const came = b.filter((x) => !a.includes(x));
    if (gone.length || came.length) return [...gone.map((x) => ({ at, what, from: x })), ...came.map((x) => ({ at, what, to: x }))];
  }
  if (JSON.stringify(from) === JSON.stringify(to) || (from === undefined && Array.isArray(to) && !to.length)) return [];
  return [{ at, what, ...(from !== undefined && { from }), ...(to !== undefined && { to }) }];
};
export const readChanges = (v: unknown): Change[] =>
  (Array.isArray(v) ? v.filter((x): x is Change & Bag => isBag(x) && typeof x.at === 'number' && typeof x.what === 'string') : []);
