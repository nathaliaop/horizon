import { addDays, daysBetween, weekStart, type DateKey } from './dates';
import type { HorizonState } from './types';

/** Where the goal stops rising by itself, and how much it rises each time. */
export const STEPS_TOP = 8000;
export const STEPS_RISE = 1000;
/** Weeks at the goal before it rises. They need not be in a row: a bad week only delays it. */
const WEEKS = 2;
/** A week with fewer days than this says too little. */
const DAYS = 4;

/** Finished weeks, from the one the goal was set in, whose average reached it. */
export const weeksAtGoal = (s: HorizonState, today: DateKey): number => {
  const count = Math.max(0, Math.round(daysBetween(s.stepsSince, weekStart(today)) / 7));
  return Array.from({ length: count }, (_, w) => {
    const days = Array.from({ length: 7 }, (_, i) => s.days[addDays(s.stepsSince, w * 7 + i)]?.steps).filter((n) => n !== undefined);
    return days.length >= DAYS && days.reduce((a, b) => a + b, 0) / days.length >= s.targets.steps;
  }).filter(Boolean).length;
};
/** Up a step after two weeks at the goal, never down. */
export const raiseSteps = (s: HorizonState, today: DateKey): HorizonState => {
  if (!s.settings.stepsRise || s.targets.steps >= STEPS_TOP || weeksAtGoal(s, today) < WEEKS) return s;
  const targets = { ...s.targets, steps: Math.min(STEPS_TOP, s.targets.steps + STEPS_RISE) };
  const day = s.days[today];
  return { ...s, targets, stepsSince: weekStart(today), days: day ? { ...s.days, [today]: { ...day, targets } } : s.days };
};
