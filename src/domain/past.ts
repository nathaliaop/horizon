import { addDays, fromKey, toKey, weekday, type DateKey } from './dates';
import { CAN_MG, doneSets, factsOf, isActive, sessionsOf, sleepMinutes, totalsOf, trained } from './day';
import { mealsLogged } from './nutrition';
import type { DayLog, HorizonState } from './types';

export const GOALS = ['sleep', 'kcal', 'protein', 'training', 'water', 'steps'] as const;
export type Goal = (typeof GOALS)[number];
/** Anything written down, even one can or one note. */
export const logged = (d: DayLog | undefined): d is DayLog => !!d && (isActive(d) || d.cans.length > 0 || d.notes.length > 0 || d.assessments.length > 0 || d.cardio.length > 0 || !!d.plates?.length);
/** The goals a day reached, each by the targets that day had. Calories can only be told once the day is over. */
export const reachedOf = (d: DayLog, over: boolean): Goal[] => {
  const f = factsOf(d, over);
  const yes: Record<Goal, boolean> = { sleep: f.rested, kcal: f.onTarget, protein: f.protein, training: d.cardio.length > 0 || trained(d), water: f.hydrated, steps: f.walked };
  return GOALS.filter((g) => yes[g]);
};
/** How deep the tile of a day is: 0 with nothing written down, then deeper the more goals were reached. */
export type Level = 0 | 1 | 2 | 3;
export const levelOf = (d: DayLog | undefined, over: boolean): Level => { if (!logged(d)) return 0; const n = reachedOf(d, over).length; return n < 2 ? 1 : n < 4 ? 2 : 3; };

export const AMOUNTS = ['Water', 'Steps', 'Caffeine', 'Sugar'] as const;
export type Amount = (typeof AMOUNTS)[number];
/** How much of one thing a day had, or null when there is nothing to tell it from. */
export const amountOf = (d: DayLog | undefined, what: Amount): number | null => {
  if (!logged(d)) return null;
  if (what === 'Steps') return d.steps ?? null;
  if (what === 'Caffeine') return d.cans.length * CAN_MG;
  if (what === 'Sugar') return mealsLogged(d) > 0 ? totalsOf(d).sugar : null;
  return d.waterMl || null;
};
/** Caffeine has a limit no day passes, so there the days without any are what counts. */
export const amountMet = (d: DayLog, what: Amount, over: boolean): boolean => {
  const f = factsOf(d, over);
  return what === 'Steps' ? f.walked : what === 'Caffeine' ? d.cans.length === 0 : what === 'Sugar' ? f.lowSugar : f.hydrated;
};
/** The average leaves today out, which is still going. */
export const monthAmounts = (s: HorizonState, date: DateKey, today: DateKey, what: Amount): { average: number | null; met: number } => {
  const all = monthDays(date).filter((d) => d <= today).flatMap((on) => { const day = s.days[on]; const much = amountOf(day, what); return day && much !== null ? [{ much, over: on < today, met: amountMet(day, what, on < today) }] : []; });
  const over = all.filter((x) => x.over);
  return { average: over.length ? over.reduce((n, x) => n + x.much, 0) / over.length : null, met: all.filter((x) => x.met && (x.over || what !== 'Caffeine')).length };
};

/** Any day of a month stands for it. */
export const monthStart = (date: DateKey): DateKey => `${date.slice(0, 7)}-01`;
export const monthBy = (date: DateKey, n: number): DateKey => { const d = fromKey(monthStart(date)); d.setMonth(d.getMonth() + n); return toKey(d); };
export const monthDays = (date: DateKey): DateKey[] => { const from = monthStart(date); const to = monthBy(date, 1); const days: DateKey[] = []; for (let d = from; d < to; d = addDays(d, 1)) days.push(d); return days; };
/** Empty places before the first of the month, in a week that begins on Monday. */
export const monthGap = (date: DateKey): number => weekday(monthStart(date));
/** The first day there is anything about. */
export const firstDay = (s: HorizonState): DateKey => Object.keys(s.days).reduce((a, b) => (b < a ? b : a), s.startedOn);

export const monthSums = (s: HorizonState, date: DateKey): { days: number; workouts: number; sleepMin: number | null } => {
  const all = monthDays(date).flatMap((d) => s.days[d] ?? []);
  const nights = all.flatMap((d) => (d.sleep ? [sleepMinutes(d.sleep)] : []));
  return {
    days: all.filter(logged).length,
    workouts: all.reduce((n, d) => n + d.cardio.length + sessionsOf(d).filter(([, x]) => doneSets(x) > 0).length, 0),
    sleepMin: nights.length ? Math.round(nights.reduce((a, b) => a + b, 0) / nights.length) : null,
  };
};
