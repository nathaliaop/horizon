import { isPlay, longRun, RUN_PLAN, slotsFor, weekFor, type PlanSlot, type PlanWeek } from './catalog/running';
import { dayOf, factsOf, weekDates } from './day';
import { daysBetween, weekday, weekStart, type DateKey } from './dates';
import { raceView } from './race';
import type { CardioLog, HorizonState, RunPlan, Zone } from './types';

export const planWeek = (n: number): PlanWeek => RUN_PLAN[Math.min(RUN_PLAN.length, Math.max(1, n)) - 1] ?? RUN_PLAN[0];

/** Rounds on the Sundays between the end of the plan and the race, by weeks left modulo four: 18 km three weeks before it, never two weeks running. */
const HOLD = [7, 11, 10, 13];
export type RaceStage = 'hold' | 'easier' | 'race';
/** Counting from week 13 on: with the race near, or the plan finished, the week bends to fit. */
export const raceStage = (s: HorizonState, today: DateKey): RaceStage | null => {
  if (!planWeek(s.run.week).long) return null;
  const monday = weekStart(today);
  const left = daysBetween(monday, weekStart(raceView(s, today).date)) / 7;
  if (left <= 2) return left ? 'easier' : 'race';
  const last = RUN_PLAN.length;
  return s.run.week === last && Object.keys(s.days).some((d) => d < monday && s.days[d]!.cardio.some((c) => c.plan?.week === last && c.plan.slot === 'day3')) ? 'hold' : null;
};
/** What this week really asks. The number stays the plan's, so logs keep their place. */
export const weekOf = (s: HorizonState, today: DateKey): PlanWeek => {
  const base = planWeek(s.run.week);
  const stage = raceStage(s, today);
  if (!stage || !base.long) return base;
  const left = daysBetween(weekStart(today), weekStart(raceView(s, today).date)) / 7;
  if (stage === 'race') return { ...base, jogSec: 900, minutes: 25, hard: { ...base.hard, rounds: 2, pushSec: 60, easySec: 120, minutes: 16 }, long: longRun(13) };
  if (stage === 'hold') return { ...base, long: longRun(HOLD[left % 4]!) };
  return { ...base, ...(left === 1 ? { jogSec: 1200, minutes: 30, hard: { ...base.hard, rounds: 3, minutes: 25 } } : {}), long: longRun(Math.min(base.long.rounds, left === 1 ? 5 : 8)) };
};

export interface DatedCardio extends CardioLog { date: DateKey }
export const cardioIn = (s: HorizonState, dates: readonly DateKey[]): DatedCardio[] =>
  dates.flatMap((date) => (s.days[date]?.cardio ?? []).map((c) => ({ ...c, date })));
export const recentCardio = (s: HorizonState, n: number): DatedCardio[] =>
  cardioIn(s, Object.keys(s.days).sort()).reverse().slice(0, n);

export interface WeekView {
  slots: { slot: PlanSlot; log: DatedCardio | null }[];
  /** The game of this week, whatever day it was played. */
  play: DatedCardio | null;
  next: PlanSlot | null;
  easyMin: number;
  hardMin: number;
  minutes: number;
  km: number;
  mobility: number;
  lifts: number;
}
/** Four fifths of a session is the session. Less still counts, as minutes. */
export const coversRun = (plan: PlanWeek, zone: Zone, minutes: number): boolean => minutes >= (zone === 'VO2' ? plan.hard.minutes : plan.minutes) * 0.8;
/** The next session of the plan that this much of a run would complete. */
export const slotFor = (s: HorizonState, date: DateKey, zone: Zone, minutes: number): PlanSlot | undefined => {
  const week = weekOf(s, date);
  return weekView(s, date, 0).slots.find((x) => x.slot.zone === zone && !x.log && coversRun(weekFor(week, x.slot), zone, minutes))?.slot;
};
/** The session the plan has for this weekday, if any. */
export const plannedOn = (s: HorizonState, date: DateKey): { zone: Zone; minutes: number } | null => {
  const slot = slotsFor(s.run.week).find((x) => x.weekday === weekday(date));
  const week = weekOf(s, date);
  return slot ? { zone: slot.zone, minutes: slot.zone === 'VO2' ? week.hard.minutes : weekFor(week, slot).minutes } : null;
};
/** This calendar week: plan slots, plus every easy minute, after-lifting cardio included. */
export const weekView = (s: HorizonState, today: DateKey, now: number): WeekView => {
  const dates = weekDates(weekStart(today));
  const logs = cardioIn(s, dates);
  const slots = slotsFor(s.run.week).map((slot) => ({ slot, log: logs.find((l) => l.plan?.slot === slot.id) ?? null }));
  const facts = dates.map((d) => factsOf(dayOf(s, d), d < today, now));
  return {
    slots, play: logs.find((l) => isPlay(l.activity)) ?? null, next: slots.find((x) => !x.log)?.slot ?? null,
    easyMin: facts.reduce((t, f) => t + f.easyMin, 0),
    hardMin: logs.filter((l) => l.zone === 'VO2').reduce((t, l) => t + l.minutes, 0),
    minutes: logs.reduce((t, l) => t + l.minutes, 0),
    km: logs.reduce((t, l) => t + (l.km ?? 0), 0),
    mobility: facts.filter((f) => f.mobility).length,
    lifts: facts.reduce((t, f) => t + f.lifts, 0),
  };
};

/** On a new Monday the plan moves on after two walk/jogs. Otherwise the same week simply waits. */
export const rollPlan = (s: HorizonState, today: DateKey): RunPlan => {
  const monday = weekStart(today);
  if (monday <= s.run.monday) return s.run;
  const done = cardioIn(s, weekDates(s.run.monday)).filter((c) => c.plan?.week === s.run.week && c.zone === 'Z2').length;
  const week = !s.run.repeat && done >= 2 ? Math.min(RUN_PLAN.length, s.run.week + 1) : s.run.week;
  return { week, monday, repeat: false };
};
