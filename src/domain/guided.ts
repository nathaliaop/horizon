import { planFor, ROUTINES } from './catalog/cardio';
import type { PlanWeek } from './catalog/running';
import type { CardioPlan, HorizonState, Zone } from './types';

const EDGE_SEC = 300;
/** A run of the 5K plan as something to follow: walk, rounds, walk. Easy runs use the speeds of their treadmill intervals. */
export const guideFor = (s: Pick<HorizonState, 'cardioPlans'>, week: PlanWeek, zone: Zone): CardioPlan => {
  const pace = planFor(s, ROUTINES[0]);
  const walk = { sec: EDGE_SEC, a: (pace.slow ?? pace.warm).a, b: 0 };
  // Hard days may be on a bike or a hill, so they carry no speed.
  if (zone === 'VO2') {
    const { rounds, pushSec, easySec } = week.hard;
    return { warm: { ...walk, a: 0 }, main: { sec: pushSec, a: 0, b: 0 }, slow: { sec: easySec, a: 0, b: 0 }, rounds, cool: { ...walk, a: 0 } };
  }
  return { warm: walk, main: { sec: week.jogSec, a: pace.main.a, b: 0 }, slow: week.walkSec ? { ...walk, sec: week.walkSec } : null, rounds: week.rounds, cool: walk };
};
