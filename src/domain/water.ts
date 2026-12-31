import { weighIns } from './body';
import { dayOf } from './day';
import type { DateKey } from './dates';
import type { HorizonState } from './types';

const STEP = 250;
/** 30 ml for each kilo, between 2 and 3 litres. Null until there is a weight to count from. */
export const idealWater = (s: HorizonState): number | null => {
  const kg = weighIns(s).at(-1)?.kg;
  return kg ? Math.min(3000, Math.max(2000, Math.round((kg * 30) / STEP) * STEP)) : null;
};
/** Each new weight sets the water goal again, unless they picked one themselves. */
export const followWeight = (s: HorizonState, today: DateKey): HorizonState => {
  const waterMl = idealWater(s);
  if (!s.settings.waterByWeight || waterMl === null || waterMl === s.targets.waterMl) return s;
  const targets = { ...s.targets, waterMl };
  const day = s.days[today];
  return { ...s, targets, days: day ? { ...s.days, [today]: { ...day, targets } } : s.days };
};
/** A weight on its day. The first one ever is where they start from. */
export const putWeight = (s: HorizonState, date: DateKey, weightKg: number, today: DateKey): HorizonState => followWeight({
  ...s,
  days: { ...s.days, [date]: { ...dayOf(s, date), weightKg } },
  profile: s.profile.startKg <= 0 ? { ...s.profile, startKg: weightKg } : s.profile,
}, today);
