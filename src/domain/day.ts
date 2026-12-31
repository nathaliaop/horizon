import { addDays, clockFrom, dayShort, minutesOf, MONDAY, weekday, type DateKey } from './dates';
import { mealsLogged, entriesOf, sumMacros } from './nutrition';
import { say } from '../i18n';
import { MOBILITY, MOVE_SETS, splitOf, STRETCHES, LIFT_DAYS } from './catalog/workouts';
import { elapsedMs } from './stopwatches';
import type { DayLog, Id, HorizonState, LiftSession, Med, Sleep, SplitId, Targets } from './types';

export const CAN_MG = 80;
/** The most a day takes: what health agencies call safe for a healthy adult. */
export const MAX_CAFFEINE_MG = 400;
export const roomForCan = (day: Pick<DayLog, 'cans'>): boolean => (day.cans.length + 1) * CAN_MG <= MAX_CAFFEINE_MG;
export const BOTTLE_ML = 250;

export const emptyDay = (targets: Targets): DayLog => ({
  targets, waterMl: 0, meds: [], care: [], cans: [], checkIn: {}, notes: [],
  meals: {}, lifts: {}, mobility: [], cardio: [], assessments: [],
});
export const dayOf = (s: HorizonState, date: DateKey): DayLog => s.days[date] ?? emptyDay(s.targets);

/** The night to aim for: midnight to eight, and in bed earlier when the goal asks for more. The goal is the least, not the plan. */
export const goalNight = (minutes: number): Pick<Sleep, 'bed' | 'wake'> => ({ bed: clockFrom(1440 + 480 - Math.max(480, minutes)), wake: '08:00' });
export const sleepMinutes = (sleep: Sleep | undefined): number =>
  sleep ? (minutesOf(sleep.wake) - minutesOf(sleep.bed) + 1440) % 1440 : 0;

export const setsOf = (session: LiftSession | undefined) => Object.values(session?.sets ?? {}).flat();
export const doneSets = (session: LiftSession | undefined): number => setsOf(session).filter((x) => x.done).length;
export const plannedSets = (id: SplitId): number => splitOf(id).exercises.reduce((n, e) => n + e.sets, 0);
/** Two thirds of the plan already counts: a shorter day is still a session. */
export const setsToCount = (id: SplitId): number => Math.ceil((plannedSets(id) * 2) / 3);
/** Measured against the sets that session had, so older and shorter workouts keep counting. */
export const sessionCounts = (session: LiftSession | undefined): boolean => { const all = setsOf(session).length; return all > 0 && doneSets(session) * 3 >= all * 2; };
/** How much of the workout was done, 0 to 1. */
export const shareDone = (session: LiftSession): number => doneSets(session) / Math.max(1, setsOf(session).length);

export const sessionsOf = (day: DayLog): [SplitId, LiftSession][] => Object.entries(day.lifts) as [SplitId, LiftSession][];
export const trained = (day: DayLog): boolean => sessionsOf(day).some(([, s]) => doneSets(s) > 0);

/** Cardio after lifting counts as easy minutes too, up to the last second banked. */
export const afterLiftMinutes = (day: DayLog, now: number): number =>
  Math.floor(sessionsOf(day).reduce((t, [, s]) =>
    t + Object.values(s.cardio).reduce((u, w) => u + elapsedMs(w, w.startedAt === null ? 0 : now), 0), 0) / 60_000);

/** Listed only on the days it is for, while it is switched on. A training day is one with weights. */
export const isDue = (med: Med, date: DateKey, day: DayLog): boolean => (med.remind && med.days.includes(weekday(date))) || day.meds.includes(med.id);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && b.every((d) => a.includes(d));
/** "Daily", "Training days" or "Tue, Thu, Sat". */
export const daysOf = (med: Pick<Med, 'days'>, inline?: 'inline'): string => {
  return med.days.length === 7 ? say('Daily', inline) : same(med.days, LIFT_DAYS) ? say('Training days', inline)
    : [...med.days].sort().map((d) => dayShort(addDays(MONDAY, d))).join(', ');
};
/** In the order of the day. */
export const byTime = (meds: readonly Med[]): Med[] => [...meds].sort((a, b) => a.time.localeCompare(b.time));
export const medsDue = (s: HorizonState, date: DateKey): Med[] => byTime(s.meds.filter((m) => isDue(m, date, dayOf(s, date))));

/** The average of the days with steps, in the week that ends today. */
export const stepsWeek = (s: HorizonState, today: DateKey): { average: number; days: number } => {
  const all = Array.from({ length: 7 }, (_, i) => s.days[addDays(today, -i)]?.steps).filter((n) => n !== undefined);
  return { average: all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : 0, days: all.length };
};
export const totalsOf = (day: DayLog) => sumMacros(entriesOf(day));

/** What a day amounts to. The trail, the skills and the Almanac all read these same facts. */
export interface DayFacts {
  active: boolean;
  hydrated: boolean;
  rested: boolean;
  careDay: boolean;
  meditated: boolean;
  lifts: number;
  easyMin: number;
  hardSessions: number;
  mobility: boolean;
  stretched: boolean;
  walked: boolean;
  moves: number;
  protein: boolean;
  weighIn: boolean;
  allRound: boolean;
  /** These three can only be judged once the day is over. */
  onTarget: boolean;
  lowSugar: boolean;
  earlyCaffeine: boolean;
}

/** Two moves make a morning. Four stretches of the six are enough. */
export const MOBILITY_COUNTS = 2;
export const STRETCH_COUNTS = 4;
const doneOf = (day: DayLog, list: readonly { id: Id }[]) => list.filter((m) => day.mobility.includes(m.id)).length;
/** The Outlive routine and the stretches are ticked alike but counted apart. */
export const outliveMoves = (day: DayLog): number => doneOf(day, MOBILITY);
export const stretchMoves = (day: DayLog): number => doneOf(day, STRETCHES);
/** Every 24 mornings done bring one more move, from 2 (about 5 min) to 4 (about 10). Missed ones only delay it. */
const MORNINGS_A_STEP = 24;
const MOST_MOVES = 4;
export const morningPlan = (s: HorizonState, today: DateKey): { moves: number; toNext: number | null } => {
  const done = Object.entries(s.days).filter(([d, day]) => d < today && outliveMoves(day) >= MOBILITY_COUNTS).length;
  const moves = Math.min(MOST_MOVES, 2 + Math.floor(done / MORNINGS_A_STEP));
  return { moves, toNext: moves < MOST_MOVES ? MORNINGS_A_STEP - (done % MORNINGS_A_STEP) : null };
};
export const moveSets = (day: DayLog, id: Id): boolean[] =>
  Array.from({ length: MOVE_SETS }, (_, i) => day.moves?.[id]?.[i] ?? day.mobility.includes(id));

/** Anything logged at all: they showed up. */
export const isActive = (day: DayLog): boolean => day.waterMl > 0 || day.meds.length > 0 || day.care.length > 0 || mealsLogged(day) > 0 || day.cardio.some((c) => c.minutes >= 10)
    || day.sleep !== undefined || day.weightKg !== undefined || day.steps !== undefined || day.mobility.length > 0
    || Object.keys(day.checkIn).length > 0 || trained(day);
/** A few hard minutes are minutes, not a session. */
const HARD_SESSION_MIN = 15;
export const factsOf = (day: DayLog, over: boolean, now = 0, meds = 2): DayFacts => {
  const total = totalsOf(day);
  const meals = mealsLogged(day);
  const lifts = sessionsOf(day).filter(([, s]) => sessionCounts(s)).length;
  const easyMin = afterLiftMinutes(day, now) + day.cardio.filter((c) => c.zone === 'Z2').reduce((t, c) => t + c.minutes, 0);
  const hardSessions = day.cardio.filter((c) => c.zone === 'VO2' && c.minutes >= HARD_SESSION_MIN).length;
  const mobility = outliveMoves(day) >= MOBILITY_COUNTS;
  const moves = lifts + day.cardio.filter((c) => c.minutes >= 10).length + (mobility ? 1 : 0);
  const active = isActive(day);
  const t = day.targets;
  return {
    stretched: stretchMoves(day) >= STRETCH_COUNTS,
    walked: (day.steps ?? 0) >= t.steps,
    active, lifts, easyMin, hardSessions, mobility, moves,
    hydrated: day.waterMl >= t.waterMl,
    rested: sleepMinutes(day.sleep) >= t.sleepMin,
    careDay: day.care.includes('morning') && day.meds.length >= Math.min(2, meds),
    meditated: day.care.includes('meditation'),
    protein: total.protein >= t.protein,
    weighIn: day.weightKg !== undefined,
    allRound: day.waterMl >= 1000 && meals >= 2 && (moves > 0 || easyMin >= 10),
    onTarget: over && total.kcal >= t.kcal * 0.8 && total.kcal <= t.kcal + 150,
    lowSugar: over && total.kcal >= t.kcal / 2 && total.sugar <= t.sugar,
    earlyCaffeine: over && active && day.cans.every((c) => minutesOf(c) <= minutesOf(t.caffeineCutoff)),
  };
};

/** The most recent earlier session of a split, to prefill weights. */
export const lastSession = (s: HorizonState, id: SplitId, before: DateKey): { date: DateKey; session: LiftSession } | null => {
  const dates = Object.keys(s.days).filter((d) => d < before).sort().reverse();
  for (const date of dates) {
    const session = s.days[date]?.lifts[id];
    if (session && doneSets(session) > 0) return { date, session };
  }
  return null;
};

export const weekDates = (monday: DateKey): DateKey[] => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
