import type { Action } from './actions';
import { trend, weeklyRate, weighIns } from './body';
import { addDays, daysBetween, type DateKey } from './dates';
import type { HorizonState, Targets } from './types';

/** Kilos either side of the goal that are only the weight moving about. */
export const KEEP_BAND = 2;
export const KEEP_STEP = 100;
/** How long the weight needs to show what a change of calories did. */
const LOOK_DAYS = 14;
/** Kilos a week below which nothing is really happening. A step of calories is worth about as much. */
const STILL = 0.1;

export type KeepSays = 'few' | 'wait' | 'losing' | 'below' | 'steady' | 'rising' | 'above';
export interface KeepView { says: KeepSays; low: number; high: number; avg: number | null; /** The day of the next look, while waiting. */ next: DateKey | null }
/** What the weight does once the goal is to stay there. */
export const keepView = (s: HorizonState, today: DateKey): KeepView => {
  const { goalKg, keep } = s.profile;
  const all = weighIns(s);
  const last = trend(all).at(-1);
  const view = (says: KeepSays, next: DateKey | null = null): KeepView => ({ says, low: goalKg - KEEP_BAND, high: goalKg + KEEP_BAND, avg: last?.avg ?? null, next });
  if (!last || daysBetween(last.date, today) > LOOK_DAYS) return view('few');
  if (last.avg > goalKg + KEEP_BAND) return view('above');
  const next = keep?.stepOn ? addDays(keep.stepOn, LOOK_DAYS) : null;
  if (next && today < next) return view('wait', next);
  // Only what was weighed since the last change says anything about it.
  const rate = weeklyRate(trend(all.filter((p) => !keep?.stepOn || p.date > keep.stepOn)));
  if (rate === null) return view('few');
  return view(rate < -STILL ? 'losing' : last.avg < goalKg - KEEP_BAND ? 'below' : rate > STILL ? 'rising' : 'steady');
};
/** The day of today follows, as with any other goal. The difference is carbs, so protein and fat stay. */
const withKcal = (s: HorizonState, today: DateKey, kcal: number): HorizonState => {
  const targets: Targets = { ...s.targets, kcal, carbs: Math.max(0, Math.round(s.targets.carbs + (kcal - s.targets.kcal) / 4)) };
  const day = s.days[today];
  return { ...s, targets, days: day ? { ...s.days, [today]: { ...day, targets } } : s.days };
};
const losing = (s: HorizonState): HorizonState => {
  const { keep: _, ...profile } = s.profile;
  return { ...s, profile };
};
/** The 7-day average is at the goal, and they have not said yet that they want to stay there. */
export const canKeep = (s: HorizonState): boolean => {
  const { startKg, goalKg, keep } = s.profile;
  const last = trend(weighIns(s)).at(-1);
  return !keep && goalKg > 0 && !!last && startKg > goalKg && last.avg <= goalKg;
};
/** Changes no number: calories only move when they say so. */
export const startKeep: Action = (s, { today }) => (canKeep(s) ? { ...s, profile: { ...s.profile, keep: { since: today, kcal: s.targets.kcal } } } : s);
/** A goal under the weight of now means losing again. */
export const newGoal = (s: HorizonState): HorizonState => {
  const last = trend(weighIns(s)).at(-1);
  return s.profile.keep && last && last.avg > s.profile.goalKg ? losing(s) : s;
};
/** The button of the card on Body, if it has one now. */
export const keepAsk = (s: HorizonState, today: DateKey): 'keep' | 'more' | 'less' | null => {
  if (!s.profile.keep) return canKeep(s) ? 'keep' : null;
  const { says } = keepView(s, today);
  return says === 'losing' || says === 'below' ? 'more' : says === 'above' ? 'less' : null;
};
export const eatMore: Action = (s, { today }) => (s.profile.keep
  ? withKcal({ ...s, profile: { ...s.profile, keep: { ...s.profile.keep, stepOn: today } } }, today, s.targets.kcal + KEEP_STEP) : s);
/** Back to losing, with the calories from before. */
export const loseAgain: Action = (s, { today }) => (s.profile.keep ? losing(withKcal(s, today, Math.min(s.targets.kcal, s.profile.keep.kcal))) : s);
