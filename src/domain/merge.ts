type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Equal in what they hold. The order of keys never matters, because the cloud does not keep it. */
export const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isObj(a) || !isObj(b)) return false;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => same(a[k], b[k]));
};
/** A list as a table, when each thing on it can be told apart: by its id, or because it is a word. */
const table = (list: readonly unknown[]): Obj | null => {
  const rows = list.map((x) => (typeof x === 'string' ? x : isObj(x) && typeof x.id === 'string' ? x.id : null));
  return rows.includes(null) ? null : Object.fromEntries(rows.map((k, i) => [k, list[i]]));
};
/**
 * Puts together what two devices did since `base`, the last save both knew. What only one of them changed is kept, day by
 * day and meal by meal. When both changed the very same thing `mine` wins, and a change always wins over a removal.
 */
export const merge = (base: unknown, mine: unknown, theirs: unknown): unknown => {
  if (same(mine, theirs) || same(theirs, base)) return mine;
  if (same(mine, base)) return theirs;
  if (isObj(mine) && isObj(theirs)) {
    const from = isObj(base) ? base : {};
    const keys = [...new Set([...Object.keys(theirs), ...Object.keys(mine)])];
    return Object.fromEntries(keys.map((k) => [k, merge(from[k], mine[k], theirs[k])]).filter(([, v]) => v !== undefined));
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const [b, m, t] = [table(Array.isArray(base) ? base : []), table(mine), table(theirs)];
    if (b && m && t) return Object.values(merge(b, m, t) as Obj);
  }
  return mine === undefined ? theirs : mine;
};
