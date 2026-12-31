import { editSet, logPlanned, openSession, type Action } from './actions';
import { alarmsFor, DAYS_AHEAD, type Alarm } from './alarms';
import { stepsOf, type StepKind } from './catalog/cardio';
import { PLAN_SLOTS, RUN_PLAN, slotsFor, weekFor, type PlanSlot } from './catalog/running';
import { LIFT_DAYS, restOn, splitFor, splitOf, SPLITS } from './catalog/workouts';
import { addDays, daysBetween, weekday, weekStart, type DateKey } from './dates';
import { CAN_MG, dayOf, MAX_CAFFEINE_MG, medsDue, roomForCan } from './day';
import { guideFor } from './guided';
import { doneOn, runOn } from './pace';
import { cardioIn, weekOf } from './run';
import type { HorizonState, Id, SplitId, Zone } from './types';
import { say, t } from '../i18n';

/** A day as the app on the watch shows it. */
export interface WristDay { water: number; goal: number; cans: number; mostCans: number; canMg: number; meds: { id: Id; name: string; time: string; taken: boolean }[]; rest: number; lift: string; split?: SplitId; sets?: WristSet[]; cardio?: WristCardio }
/** One set, in the order they are done: two exercises in turns come one after the other. */
export interface WristSet { ex: Id; name: string; n: number; of: number; kg: number; reps: number; done: boolean }
/** The session of the plan, part by part. A fast part buzzes once, the others twice. */
export interface WristCardio { slot: Id; week: number; on: string; done: boolean; parts: { name: string; sec: number; fast: boolean; n: number; of: number }[] }
/** Something tapped on the watch. */
export type Said = { id: Id; date: DateKey; at?: number } & ({ what: 'water'; ml: number } | { what: 'can'; clock: string } | { what: 'med'; med: Id; on: boolean }
  | { what: 'set'; split: SplitId; ex: Id; n: number; kg: number; reps: number; on: boolean } | { what: 'cardio'; slot: Id; week: number; secs: number[] });

/** Further ahead than this nobody knows the weights or the week of the plan. */
const TRAINING_DAYS = 28;
const setsOn = (s: HorizonState, split: SplitId, date: DateKey): WristSet[] => {
  const { sets } = openSession(s, split, date);
  return splitOf(split).groups.flatMap((g) => {
    const pair = g.filter((e) => e !== undefined);
    return Array.from({ length: Math.max(...pair.map((e) => e.sets)) }, (_, n) => pair.flatMap((e) => {
      const q = sets[e.id]?.[n];
      return q ? [{ ex: e.id, name: say(e.name), n, of: sets[e.id]!.length, kg: q.kg, reps: q.reps, done: q.done }] : [];
    })).flat();
  });
};
/** The state with the plan in the week that this day will most likely have. */
const inWeek = (s: HorizonState, week: number): HorizonState => ({ ...s, run: { ...s.run, week } });
const guideOf = (s: HorizonState, slot: PlanSlot, week: number, date: DateKey) => {
  const plan = weekFor(weekOf(inWeek(s, week), date), slot);
  return { plan, guide: guideFor(s, plan, slot.zone), on: runOn(s, slot, week) };
};
const partName = (kind: StepKind, zone: Zone): string =>
  kind === 'warm' || kind === 'cool' ? t('Walk') : kind === 'slow' ? (zone === 'VO2' ? t('Easy|effort') : t('Walk')) : zone === 'VO2' ? t('Push') : t('Jog');
const cardioOn = (s: HorizonState, date: DateKey, today: DateKey): WristCardio | null => {
  const monday = weekStart(date);
  const done = (x: PlanSlot) => cardioIn(s, Array.from({ length: 7 }, (_, i) => addDays(monday, i))).some((c) => c.plan?.slot === x.id);
  const later = Math.round(daysBetween(weekStart(today), monday) / 7);
  const week = Math.min(RUN_PLAN.length, s.run.week + Math.max(0, later - (s.run.repeat ? 1 : 0)));
  const slots = slotsFor(week);
  const mine = slots.find((x) => x.weekday === weekday(date));
  // One that was missed earlier this week can still be done today, but Wednesday stays a rest day.
  const slot = mine ?? (date === today && weekday(date) !== 2 ? slots.find((x) => x.weekday < weekday(date) && !done(x)) : undefined);
  if (!slot) return null;
  const { guide, on } = guideOf(s, slot, week, date);
  return {
    slot: slot.id, week, on: say(on), done: done(slot),
    parts: stepsOf(guide).map((p) => ({ name: partName(p.kind, slot.zone), sec: p.sec, fast: p.kind === 'fast' || p.kind === 'steady', n: guide.slow ? p.round : 0, of: guide.slow && p.round ? guide.rounds : 0 })),
  };
};
const wristDay = (s: HorizonState, date: DateKey, today: DateKey): WristDay => {
  const day = dayOf(s, date);
  const split = date === today ? s.split : splitFor(weekday(date));
  const near = daysBetween(today, date) < TRAINING_DAYS;
  const cardio = near ? cardioOn(s, date, today) : null;
  return {
    water: day.waterMl, goal: day.targets.waterMl, cans: day.cans.length, mostCans: Math.floor(MAX_CAFFEINE_MG / CAN_MG), canMg: CAN_MG,
    meds: medsDue(s, date).map((m) => ({ id: m.id, name: say(m.name), time: m.time, taken: day.meds.includes(m.id) })),
    rest: s.restSec || restOn(weekday(date), split), lift: say(splitOf(split).short),
    ...(near && (date === today || LIFT_DAYS.includes(weekday(date))) ? { split, sets: setsOn(s, split, date) } : {}), ...(cardio ? { cardio } : {}),
  };
};
/** The coming days from what is logged right now: what the watch shows, and what the phone is told while horizon is closed. */
export const aheadOf = (s: HorizonState, today: DateKey, now: number): { days: Record<DateKey, WristDay>; alarms: Alarm[] } => ({
  days: Object.fromEntries(Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i)).map((d) => [d, wristDay(s, d, today)])),
  alarms: alarmsFor(s, today, now),
});

/** A session followed on the watch. The times of its parts say how long it was, and on the treadmill how far. */
const takeCardio = (x: Extract<Said, { what: 'cardio' }>): Action => (s, at) => {
  const slot = PLAN_SLOTS.find((p) => p.id === x.slot);
  if (!slot || dayOf(s, at.today).cardio.some((c) => c.plan?.slot === slot.id && c.plan.week === x.week)) return s;
  const { plan, guide, on } = guideOf(s, slot, x.week, at.today);
  const steps = stepsOf(guide);
  const sec = x.secs.reduce((sum, n) => sum + n, 0);
  if (sec < 60) return s;
  const km = on === 'Treadmill' ? Math.round(x.secs.reduce((sum, n, i) => sum + (n / 3600) * (steps[i]?.a ?? 0), 0) * 10) / 10 : 0;
  const easy = (h: HorizonState) => cardioIn(h, Array.from({ length: 7 }, (_, i) => addDays(weekStart(at.today), i))).filter((c) => c.plan?.week === h.run.week && c.zone === 'Z2').length;
  const next = logPlanned(slot, plan, Math.max(1, Math.round(sec / 60)), { ...doneOn(slot, on), ...(km > 0 ? { km } : {}) })(s, at);
  // The plan moved on, or did not, before this came in: the second run of last week still counts for it.
  const late = addDays(weekStart(at.today), 7) === s.run.monday && easy(s) < 2 && easy(next) >= 2;
  return late ? { ...next, run: { ...next.run, week: Math.min(RUN_PLAN.length, next.run.week + 1) } } : next;
};

const KEEP = 200;
/** Writes down what was tapped on the watch, each tap once. */
export const takeSaid = (said: readonly Said[]): Action => (before, { today, now }) => {
  const heard = new Set(before.heard);
  let s = before;
  for (const x of [...said].sort((a, b) => (a.at ?? 0) - (b.at ?? 0))) {
    if (heard.has(x.id)) continue;
    heard.add(x.id);
    if (x.date < s.startedOn || x.date > today) continue;
    const then = { today: x.date, now: Math.min(now, x.at ?? now) };
    if (x.what === 'cardio') { s = takeCardio(x)(s, then); continue; }
    if (x.what === 'set') {
      if (SPLITS.some((p) => p.id === x.split) && openSession(s, x.split, x.date).sets[x.ex]?.[x.n]) s = editSet(x.split, x.ex, x.n, { kg: x.kg, reps: x.reps, done: x.on })(s, then);
      continue;
    }
    const d = dayOf(s, x.date);
    const next = x.what === 'water' ? { ...d, waterMl: Math.min(6000, Math.max(0, d.waterMl + x.ml)) }
      : x.what === 'can' ? (roomForCan(d) ? { ...d, cans: [...d.cans, x.clock] } : d)
        : s.meds.some((m) => m.id === x.med) ? { ...d, meds: x.on ? [...new Set([...d.meds, x.med])] : d.meds.filter((m) => m !== x.med) } : d;
    s = { ...s, days: { ...s.days, [x.date]: next } };
  }
  return heard.size === (before.heard?.length ?? 0) ? before : { ...s, heard: [...heard].slice(-KEEP) };
};
