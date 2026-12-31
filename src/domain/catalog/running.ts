import { loose, t } from '../../i18n';
import type { Activity, Id, Play, Zone } from '../types';

/** Rounds of jogging and walking, and how long the whole session takes. */
interface Rounds { rounds: number; jogSec: number; walkSec: number; minutes: number }
export interface PlanWeek extends Rounds {
  week: number;
  phase: string;
  /** What Sunday grows into once 5K is easy, and about how far that goes. */
  long?: Rounds & { km: number };
  hard: { rounds: number; pushSec: number; easySec: number; minutes: number };
}
const wk = (
  week: number, phase: string, rounds: number, jogSec: number, walkSec: number, minutes: number,
  pushSec: number, hardMin: number, hardRounds = 4, easySec = 120,
): PlanWeek => ({ week, phase, rounds, jogSec, walkSec, minutes, hard: { rounds: hardRounds, pushSec, easySec, minutes: hardMin } });

/** Sundays after the first 5K, in rounds of ten minutes jogging and one walking. Every fourth week is a lighter one. */
const LONG = [4, 4, 5, 4, 5, 6, 6, 4, 6, 7, 7, 5, 8, 8, 9, 6, 9, 10, 10, 7, 11, 12, 8, 13];
const KM = [6, 6, 7.5, 6, 7.5, 9, 9, 6, 9, 10, 10, 7.5, 11.5, 11.5, 13, 9, 13, 14, 14, 10, 15.5, 17, 11.5, 18];
export const FIVE_K_WEEKS = 12;
/** Ten minutes jogging and one walking, this many times. */
export const longRun = (rounds: number, km = KM[LONG.indexOf(rounds)] ?? 0) => ({ rounds, jogSec: 600, walkSec: 60, minutes: 10 + rounds * 11, km });
const further = LONG.map((rounds, i): PlanWeek => ({
  ...wk(FIVE_K_WEEKS + 1 + i, i < 11 ? 'On to 10 km' : i < 23 ? 'On to 18 km' : 'First 18 km week', 1, 1800, 0, 40, 180, 30),
  long: longRun(rounds, KM[i]),
}));
/** Twelve gentle weeks from 30 second jogs to a first 5K, then 24 more in which only Sunday grows, up to 18 km. */
export const RUN_PLAN: readonly [PlanWeek, ...PlanWeek[]] = [
  wk(1, 'Walk / jog start', 6, 30, 120, 25, 120, 26),
  wk(2, 'Walk / jog start', 6, 45, 120, 27, 120, 26),
  wk(3, 'Walk / jog start', 6, 60, 120, 28, 120, 26),
  wk(4, 'Walk / jog start', 7, 60, 90, 28, 120, 26),
  wk(5, 'Steady intervals', 6, 90, 120, 31, 120, 26),
  wk(6, 'Steady intervals', 6, 120, 120, 34, 120, 26),
  wk(7, 'Steady intervals', 5, 180, 120, 35, 150, 28),
  wk(8, 'Steady intervals', 4, 300, 120, 38, 150, 28),
  wk(9, 'Continuous base', 3, 480, 120, 40, 180, 30),
  wk(10, 'Continuous base', 2, 720, 120, 38, 180, 30),
  wk(11, 'Continuous base', 1, 1200, 0, 30, 180, 30),
  wk(12, 'First 5K week', 1, 1800, 0, 40, 120, 25, 3, 180),
  ...further,
];

export interface PlanSlot {
  id: Id;
  /** 0 is Monday. */
  weekday: number;
  day: string;
  title: string;
  zone: Zone;
  activity: Activity;
}
/** Cardio comes after lifting, on Mon, Tue, Thu and Fri. Wednesday is for rest, and the hard session follows an upper body day. */
export const PLAN_SLOTS: readonly PlanSlot[] = [
  { id: 'day1', weekday: 0, day: 'Mon', title: 'Walk / Jog, Day 1', zone: 'Z2', activity: 'Walk / Jog' },
  { id: 'day2', weekday: 1, day: 'Tue', title: 'Walk / Jog, Day 2', zone: 'Z2', activity: 'Walk / Jog' },
  { id: 'hard', weekday: 3, day: 'Thu', title: 'Low-impact VO₂', zone: 'VO2', activity: 'Incline walk' },
  { id: 'day3', weekday: 4, day: 'Fri', title: 'Walk / Jog, Day 3', zone: 'Z2', activity: 'Walk / Jog' },
];
const LONG_SLOTS = PLAN_SLOTS.map((x): PlanSlot => (x.id === 'day3' ? { ...x, weekday: 6, day: 'Sun' } : x));
/** From week 13 the third run is too long to follow lifting, so it moves to Sunday. */
export const slotsFor = (week: number): readonly PlanSlot[] => (week > FIVE_K_WEEKS ? LONG_SLOTS : PLAN_SLOTS);
/** The week as that one session sees it: from week 13 the last run is longer than the others. */
export const weekFor = (week: PlanWeek, slot: Pick<PlanSlot, 'id'>): PlanWeek => (slot.id === 'day3' && week.long ? { ...week, ...week.long } : week);
/** Saturday night: a game that moves them. It is never missed, and never part of the count. */
export const PLAYS: readonly Play[] = ['Ring Fit', 'Beat Saber', 'Wii Sports', 'Rope'];
export const isPlay = (a: Activity): a is Play => (PLAYS as readonly Activity[]).includes(a);
export const Z2_WEEKLY_MIN = 90;

/** Always `min` and `s`: `m` is kept for metres of altitude. */
export const effortTime = (sec: number): string => (sec < 60 ? `${sec} s` : `${loose(sec / 60)} min`);
export const roundsText = (w: Rounds): string =>
  w.walkSec === 0 ? t('{x} continuous easy jog', { x: effortTime(w.jogSec) })
    : t('{n} × ({a} jog / {b} walk)', { n: w.rounds, a: effortTime(w.jogSec), b: effortTime(w.walkSec) });
export const hardText = (w: PlanWeek): string =>
  t('{n} × ({a} push / {b} easy)', { n: w.hard.rounds, a: effortTime(w.hard.pushSec), b: effortTime(w.hard.easySec) });
