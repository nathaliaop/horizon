/**
 * What only the owner of this horizon sees. The server sends it after the login and it is never part of the app itself,
 * where anyone could read it. `{n}` in the reasons is the goal weight.
 */
export interface Mine {
  /** The people of the story: the name written in it, and the one they read. */
  names: Record<string, string>;
  /** What each part of the care list is made of. */
  care: Record<string, string>;
  /** The race the owner trains for. A guest trains for one of their own. */
  race: string;
  why: { title: string; lead: string; parts: { icon: string; name: string; text: string }[]; tip: { name: string; text: string } } | null;
  /** Portuguese for all of the above, and for old names of theirs. */
  words: Record<string, string>;
}
const NOBODY: Mine = { names: {}, care: {}, race: '', why: null, words: {} };
let mine = NOBODY;
let people: RegExp | null = null;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
/** Takes what the server or this device had. Anything else leaves the app as every guest sees it. */
export const setMine = (raw: unknown): void => {
  mine = isObj(raw) && isObj(raw.names) && isObj(raw.care) && isObj(raw.words) ? { ...NOBODY, ...raw } as Mine : NOBODY;
  const names = Object.keys(mine.names);
  people = names.length ? new RegExp(`\\b(${names.join('|')})\\b`, 'g') : null;
};
export const getMine = (): Mine => mine;
/** Puts their names in a line of the story. */
export const withNames = (text: string): string => (people ? text.replace(people, (name) => mine.names[name] ?? name) : text);
