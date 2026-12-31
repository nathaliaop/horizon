import { RUN_PLAN } from './catalog/running';
import { addDays, daysBetween, weekday, type DateKey } from './dates';
import type { HorizonState } from './types';

/** The race, 18 km. The owner's is run on the first Sunday of December until the organisers say otherwise. */
export const expectedRace = (today: DateKey): DateKey => {
  const inYear = (y: number) => { const first = `${y}-12-01`; return addDays(first, 6 - weekday(first)); };
  const year = Number(today.slice(0, 4));
  // Right after one race, the next one is a year away.
  return inYear(year) >= today ? inYear(year) : inYear(year + 1);
};
export interface RaceView { date: DateKey; expected: boolean; days: number; weeks: number; /** Whole weeks between the end of the plan and the race. Negative when the plan is too long. */ spare: number; /** Sign-ups usually open in the second half of the year. */ signUps: boolean }
export const raceView = (s: Pick<HorizonState, 'raceOn' | 'run'>, today: DateKey): RaceView => {
  const own = s.raceOn && s.raceOn >= today ? s.raceOn : null;
  const date = own ?? expectedRace(today);
  const days = daysBetween(today, date);
  const planEnds = addDays(s.run.monday, 7 * (RUN_PLAN.length - s.run.week + 1) - 1);
  return { date, expected: !own, days, weeks: Math.floor(days / 7), spare: Math.floor(daysBetween(planEnds, date) / 7), signUps: !own && days <= 126 };
};
