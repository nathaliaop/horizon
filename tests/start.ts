import { freshState } from '@/domain/defaults';
import { sampleState } from '@/domain/sample';
import type { DateKey } from '@/domain/dates';
import type { HorizonState } from '@/domain/types';

/** Someone who has already filled in Settings: goals, height and a few meds, and nothing logged. */
export const settledState = (today: DateKey): HorizonState => {
  const s = freshState(today);
  return { ...s, meds: sampleState(today).meds, profile: { ...s.profile, heightCm: 170, goalKg: 65 }, targets: { ...s.targets, waterMl: 2750, kcal: 1500, protein: 130, carbs: 130, fat: 50, sugar: 25 } };
};
