import { TACO } from '@/domain/catalog/taco';
import { getMine, withNames } from '@/domain/mine';
import { pt } from './pt';
import { ptData } from './pt-data';

export type Lang = 'en' | 'pt';
/** What Settings stores. `auto` follows the device. */
export type LangChoice = 'auto' | Lang;
/** Every sentence of the interface. English is the key, so a missing translation does not compile. */
export type Key = keyof typeof pt;
type Vars = Record<string, string | number>;

let lang: Lang = 'en';
export const setLang = (next: Lang): void => { lang = next; };
export const getLang = (): Lang => lang;
export const locale = (): string => (lang === 'pt' ? 'pt-BR' : 'en-US');
export const langFor = (choice: LangChoice, device: string): Lang =>
  (choice === 'auto' ? (device.toLowerCase().startsWith('pt') ? 'pt' : 'en') : choice);

const words: ReadonlyMap<string, string> = new Map([...TACO.map(([en = '', br = '']) => [en, br] as const), ...Object.entries(ptData), ...Object.entries(pt)]);
/** `Good|joints` is the word "Good" where Portuguese needs its own form. */
const plain = (key: string) => key.replace(/\|.*$/, '');
const fill = (text: string, vars: Vars) => text.replace(/\{(\w+)\}/g, (all, name: string) => String(vars[name] ?? all));

/** A sentence of the interface. */
export const t = (key: Key, vars: Vars = {}): string => fill(lang === 'pt' ? pt[key] : plain(key), vars);
/** A name that comes from the catalogue or the diary. What they typed themselves comes back untouched. */
export const say = (text: string, context?: string): string => {
  const said = lang === 'pt' ? (context && words.get(`${text}|${context}`)) || words.get(text) || getMine().words[text] || text : text;
  return words.has(text) ? withNames(said) : said;
};
export const num = (n: number, digits = 0): string =>
  n.toLocaleString(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
/** At most one decimal, and none when it is whole. */
export const loose = (n: number): string => n.toLocaleString(locale(), { maximumFractionDigits: 1 });
