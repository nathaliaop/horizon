import { dayOf, factsOf, medsDue, type DayFacts } from '../day';
import { addDays, daysBetween, weekday, type DateKey } from '../dates';
import type { DayLog, HorizonState } from '../types';
import { won } from './story';

export const MAX_HEARTS = 5;
export const MAX_FLAMES = 3;
/** Fewer finished days than this are not a week to compare the next one with. */
const ENOUGH_DAYS = 3;
const DAYS_APART = 7;

/** Each day is read by the ones after it, and a year has many: its facts are worked out once. */
const known = new WeakMap<DayLog, DayFacts>();
const finished = (day: DayLog): DayFacts => { const facts = known.get(day) ?? factsOf(day, true); known.set(day, facts); return facts; };
const sick = (s: HorizonState, d: DateKey) => !!s.days[d]?.notes.includes('Sick');

export interface Hearts { hearts: number; /** Of the last seven finished days, those that reached the step goal. */ stepDays: number; days: number; /** Rolls that failed in the last seven days. */ failed: number }
/**
 * Vitality. One heart for each of the last seven finished days that reached the step goal, and one less for each roll that
 * failed in that time. Days marked Sick are skipped, and older ones take their place. `morning` leaves out what they rolled today.
 */
export const heartsOn = (s: HorizonState, date: DateKey, morning = false): Hearts => {
  const week = Array.from({ length: 21 }, (_, i) => addDays(date, -1 - i)).filter((d) => d >= s.startedOn && !sick(s, d)).slice(0, 7);
  const stepDays = week.filter((d) => { const day = s.days[d]; return !!day && finished(day).walked; }).length;
  const failed = s.story.picks.filter((p) => !won(p) && p.on > addDays(date, -DAYS_APART) && (morning ? p.on < date : p.on <= date)).length;
  return { hearts: Math.max(0, Math.min(MAX_HEARTS, stepDays - failed)), stepDays, days: week.length, failed };
};

export type FlameWhy = 'back' | 'week' | 'spent';
/** Dated by the day it could first be used. */
export interface FlameMove { date: DateKey; why: FlameWhy }
/** Fewer goals than this is a bad day, and this many or more is a day back on the road. */
const BAD = 2;
const GOOD = 3;
const goalsMet = (s: HorizonState, d: DateKey): number => {
  if (!s.days[d]) return 0;
  const day = dayOf(s, d);
  const f = finished(day);
  const due = medsDue(s, d);
  return [f.hydrated, f.protein, due.length > 0 && due.every((m) => day.meds.includes(m.id)), day.care.includes('morning') && day.care.includes('evening'), f.mobility, f.lifts > 0].filter(Boolean).length;
};
/**
 * Determination. A flame for coming back after a bad day, or for a week at least as good as the one before: never more than
 * one in seven days, and never more than three at once. Read from finished days, so it holds still all day.
 */
export const flameLog = (s: HorizonState, today: DateKey): FlameMove[] => {
  const log: FlameMove[] = [];
  let flames = 0;
  let bad = false;
  let earned: DateKey | null = null;
  let week: number[] = [];
  let before: number | null = null;
  for (let d = s.startedOn; d <= today; d = addDays(d, 1)) {
    for (const p of s.story.picks) if (p.on === d && p.roll?.first !== undefined && flames > 0) { flames -= 1; log.push({ date: d, why: 'spent' }); }
    if (d === today) break;
    let why: FlameWhy | null = null;
    if (!sick(s, d)) {
      const met = goalsMet(s, d);
      week.push(met);
      if (bad && met >= GOOD) why = 'back';
      if (met < BAD) bad = true; else if (met >= GOOD) bad = false;
    }
    if (weekday(d) === 6) {
      const mean = week.length ? week.reduce((a, b) => a + b, 0) / week.length : null;
      if (mean !== null && before !== null && mean >= BAD && mean >= before) why ??= 'week';
      // The first days are rarely a whole week, and say nothing about the next.
      before = week.length >= ENOUGH_DAYS ? mean : null;
      week = [];
    }
    if (!why || flames >= MAX_FLAMES || (earned && daysBetween(earned, d) < DAYS_APART)) continue;
    flames += 1;
    earned = d;
    log.push({ date: addDays(d, 1), why });
  }
  return log;
};
/** How many they hold. `morning` leaves out the ones spent today. */
export const flamesAt = (log: readonly FlameMove[], date: DateKey, morning = false): number =>
  log.reduce((n, m) => (m.date > date || (morning && m.why === 'spent' && m.date === date) ? n : n + (m.why === 'spent' ? -1 : 1)), 0);

/** From here up they give a buff. Spending a flame gives its buff up, so keeping them is a choice too. */
export const HEARTS_BUFF = 4;
export const FLAMES_BUFF = MAX_FLAMES;
export const BUFF = 0.1;
