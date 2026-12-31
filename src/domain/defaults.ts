import { splitFor } from './catalog/workouts';
import { addDays, weekday, weekStart, type DateKey } from './dates';
import { FRESH_STORY } from './game/story';
import type { HorizonState, Targets } from './types';

/** The reference values of Brazilian food labels, for an adult. Each person puts their own in Settings. */
export const DEFAULT_TARGETS: Targets = {
  waterMl: 2000, sleepMin: 420, kcal: 2000, protein: 50, carbs: 300, fat: 65, sugar: 50, caffeineCutoff: '14:00', steps: 3000,
};
export const freshState = (today: DateKey): HorizonState => ({
  version: 1,
  startedOn: today,
  sample: false,
  profile: { heightCm: 0, startKg: 0, goalKg: 0, paceKg: 2 },
  targets: DEFAULT_TARGETS,
  meds: [],
  days: {},
  run: { week: 1, monday: weekStart(today), repeat: false },
  split: splitFor(weekday(today)),
  splitOn: today,
  restSec: 0,
  autoRest: true,
  cardioPlans: {},
  gym: {},
  live: null,
  seen: [], edition: 9, stepsSince: weekStart(today),
  bloods: [],
  story: FRESH_STORY,
  settings: { theme: 'auto', language: 'auto', reminders: false, hydrationNudge: true, waterByWeight: true, stepsRise: true, celebrations: true },
  recapSeen: addDays(today, -1),
  skippedDays: 0,
});
