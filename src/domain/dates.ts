import { getLang, locale } from '../i18n';

/** Local calendar days as `YYYY-MM-DD`. Never built from toISOString, which is UTC. */
export type DateKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export const toKey = (d: Date): DateKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Noon avoids daylight-saving edges when adding days. */
export const fromKey = (key: DateKey): Date => {
  const [y = 1970, m = 1, d = 1] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (key: DateKey, n: number): DateKey => {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

export const daysBetween = (a: DateKey, b: DateKey): number =>
  Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);

/** Monday of the week that holds `key`. */
export const weekStart = (key: DateKey): DateKey => addDays(key, -((fromKey(key).getDay() + 6) % 7));

/** 0 is Monday. */
export const weekday = (key: DateKey): number => (fromKey(key).getDay() + 6) % 7;

export const lastDays = (end: DateKey, n: number): DateKey[] =>
  Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));

const fmt = (key: DateKey, o: Intl.DateTimeFormatOptions) => fromKey(key).toLocaleDateString(locale(), o);
/** "25 de dez." is long for a tile: "25 dez". */
const bare = (s: string) => (getLang() === 'pt' ? s.replace(' de ', ' ').replace('.', '') : s);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const dayName = (key: DateKey) => capital(fmt(key, { weekday: 'long' }));
export const dayShort = (key: DateKey) => capital(bare(fmt(key, { weekday: 'short' })));
export const monthDay = (key: DateKey) => bare(fmt(key, { month: 'short', day: 'numeric' }));
export const monthShort = (key: DateKey) => capital(bare(fmt(key, { month: 'short' })));
export const monthYear = (key: DateKey) => bare(fmt(key, { month: 'short', year: 'numeric' }));
/** With the year only when it is another one. */
export const dateSeen = (key: DateKey, today: DateKey) => (key.slice(0, 4) === today.slice(0, 4) ? monthDay(key) : fmt(key, { month: 'short', day: 'numeric', year: 'numeric' }).replaceAll(' de ', ' ').replace(getLang() === 'pt' ? '.' : '\0', ''));
export const monthLong = (key: DateKey) => capital(fmt(key, { month: 'long', year: 'numeric' }));
export const monthDayLong = (key: DateKey) => fmt(key, { month: 'long', day: 'numeric' });

export const clockOf = (d: Date): string => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const minutesOf = (clock: string): number => {
  const [h = 0, m = 0] = clock.split(':').map(Number);
  return h * 60 + m;
};
export const clockFrom = (minutes: number): string => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};
export const duration = (min: number): string => `${Math.floor(min / 60)}h${getLang() === 'pt' ? '' : ' '}${pad(min % 60)}${getLang() === 'pt' ? '' : 'm'}`;
export const stopwatch = (sec: number): string => `${Math.floor(sec / 60)}:${pad(Math.floor(sec % 60))}`;
/** Any Monday, to name weekdays from. */
export const MONDAY: DateKey = '2026-01-05';
