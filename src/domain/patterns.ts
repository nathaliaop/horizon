import { afterLiftMinutes, factsOf, sleepMinutes } from './day';
import { addDays, minutesOf, type DateKey } from './dates';
import type { DayLog, HorizonState } from './types';

/** Something that went together: the average on the days it happened, the average on the rest, and how many days are in each. */
export interface Pattern { id: 'caffeine' | 'training' | 'water'; gap: number; mine: number; rest: number; days: number; others: number }
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
/** A month has too few late cans in it to tell a habit from a bad week. */
const PATTERN_DAYS = 90;
/** Fewer days than this on either side say nothing. */
const NEED = 3;
/** Smaller than this is chance: minutes of sleep, or points out of a hundred. */
const CLEAR = 20;

/** What tends to happen together over three months. Only what is clear: a tie is not a finding. */
export const patternsOf = (s: HorizonState, today: DateKey): Pattern[] => {
  const dates = Object.keys(s.days).filter((d) => d < today && d >= addDays(today, -PATTERN_DAYS)).sort();
  const compare = (id: Pattern['id'], is: (day: DayLog) => boolean, value: (day: DayLog, d: DateKey) => number | null): Pattern[] => {
    const got = dates.flatMap((d) => { const day = s.days[d]!; const v = value(day, d); return v === null ? [] : [{ is: is(day), v }]; });
    const [a, b] = [got.filter((x) => x.is).map((x) => x.v), got.filter((x) => !x.is).map((x) => x.v)];
    if (a.length < NEED || b.length < NEED) return [];
    const [mine, rest] = [Math.round(mean(a)), Math.round(mean(b))];
    const gap = mine - rest;
    return Math.abs(gap) >= CLEAR ? [{ id, gap, mine, rest, days: a.length, others: b.length }] : [];
  };
  const night = (_: DayLog, d: DateKey) => sleepMinutes(s.days[addDays(d, 1)]?.sleep) || null;
  return [
    ...compare('caffeine', (day) => day.cans.some((c) => minutesOf(c) > minutesOf(day.targets.caffeineCutoff)), night),
    ...compare('training', (day) => factsOf(day, true).moves > 0 || afterLiftMinutes(day, 0) > 0, night),
    ...compare('water', (day) => factsOf(day, true).hydrated, (day) => (day.checkIn.energy ? (day.checkIn.energy === 'Sleepy' ? 0 : 100) : null)),
  ];
};
