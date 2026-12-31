import { planFor, ROUTINES, stepsOf, type Routine } from './catalog/cardio';
import { FIVE_K_WEEKS, type PlanSlot } from './catalog/running';
import type { Activity, Block, CardioLog, CardioPlan, HorizonState, RunOn, Surface } from './types';

const tenth = (n: number) => Math.round(n * 10) / 10;
export const kmOf = (minutes: number, kmh: number): number => tenth((minutes / 60) * kmh);
/** Kilometres covered this far into a plan of speeds. */
export const kmAt = (plan: CardioPlan, sec: number): number => {
  let left = sec;
  return stepsOf(plan).reduce((km, s) => { const part = Math.max(0, Math.min(left, s.sec)); left -= s.sec; return km + (part / 3600) * s.a; }, 0);
};
/** Oxygen a speed asks for, from the usual gym formulas: ml per kilo per minute. */
const cost = (kmh: number, incline: number): number => {
  const v = (kmh * 1000) / 60;
  const g = incline / 100;
  return kmh < 7 ? 0.1 * v + 1.8 * v * g + 3.5 : 0.2 * v + 0.9 * v * g + 3.5;
};
/** Clearly harder than their own easy jog. A guess from speed alone: the watch knows better. */
export const isHard = (kmh: number, incline: number, jogKmh: number): boolean => cost(kmh, incline) >= cost(jogKmh, 0) * 1.2;

/** The machine whose numbers a session follows: the runs share one pair of speeds, stairs and bike have their own. */
export const routineOn = (on: RunOn): Routine => ROUTINES.find((r) => r.machine === (onFoot(on) ? 'Treadmill' : on) && r.style === 'Intervals') ?? ROUTINES[0];
/** The fast and the easy number of a session, theirs or the suggestion. */
export const speedsOn = (s: Pick<HorizonState, 'cardioPlans'>, on: RunOn): { fast: Block; easy: Block } => {
  const plan = planFor(s, routineOn(on));
  return { fast: plan.main, easy: plan.slow ?? plan.warm };
};

/** The plan decides everything and says where a run is best; they can always pick the other place. */
export const RUN_WHERE: readonly Surface[] = ['Treadmill', 'Street'];
export const onFoot = (on: RunOn): on is Surface => on === 'Treadmill' || on === 'Street';
/** One run a week is better outside, where the race is: Tuesday once they jog eight minutes at a time, then the long Sunday. */
export const streetFor = (slot: Pick<PlanSlot, 'id'>, week: number): boolean => week >= 9 && slot.id === (week > FIVE_K_WEEKS ? 'day3' : 'day2');
/** Runs are runs. The hard day spares the joints: stairs one week, bike the next, never both in one session. */
export const runOn = (s: Pick<HorizonState, 'runOn' | 'run'>, slot: PlanSlot, week = s.run.week): RunOn =>
  slot.zone === 'VO2' ? (week % 2 ? 'Stairs' : 'Bike') : RUN_WHERE.find((x) => x === s.runOn?.[slot.id]) ?? (streetFor(slot, week) ? 'Street' : 'Treadmill');
/** What a session done there says about itself. */
export const doneOn = (slot: PlanSlot, on: RunOn): Pick<CardioLog, 'activity' | 'surface'> =>
  onFoot(on) ? { activity: slot.activity, surface: on } : { activity: on satisfies Activity };
