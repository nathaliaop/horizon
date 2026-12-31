import { expect, test } from 'vitest';
import * as act from '../src/domain/actions';
import { addDays } from '../src/domain/dates';
import { dayOf } from '../src/domain/day';
import { settledState as freshState } from './start';
import { firstDay, monthBy, monthDays, monthGap, monthAmounts, monthSums, amountOf, levelOf, logged, reachedOf } from '../src/domain/past';
import { sampleState } from '../src/domain/sample';
import type { HorizonState } from '../src/domain/types';

const today = '2026-12-16';
const on = (s: HorizonState, date: string, ...all: act.Action[]) => all.reduce((x, a) => a(x, { today: date, now: 0 }), s);
const egg = { name: 'Egg', grams: 50, kcal: 70, protein: 6, carbs: 0, fat: 5, sugar: 0, source: 'AI' as const };

test('a month knows its days, its gap and its neighbours', () => {
  expect(monthDays('2028-02-11')).toHaveLength(29);
  expect(monthDays(today).at(-1)).toBe('2026-12-31');
  expect(monthGap(today)).toBe(1);
  expect([monthBy('2026-01-31', -1), monthBy('2026-12-31', 1)]).toEqual(['2025-12-01', '2027-01-01']);
});
test('a day is deeper the more goals it reached, by the targets it had', () => {
  expect(levelOf(undefined, true)).toBe(0);
  const s = on(freshState(today), today, act.addWater(250));
  expect([levelOf(s.days[today], false), reachedOf(s.days[today]!, false)]).toEqual([1, []]);
  const more = on(s, today, act.addWater(2500), act.logSteps(3000, today), act.logPast('Bike', 'Z2', 20), act.logSleep({ bed: '00:30', wake: '07:30', quality: 'Good' }));
  expect(reachedOf(more.days[today]!, false)).toEqual(['sleep', 'training', 'water', 'steps']);
  expect(levelOf(more.days[today], false)).toBe(3);
  const strict = { ...more.days[today]!, targets: { ...more.targets, sleepMin: 480 } };
  expect(reachedOf(strict, false)).not.toContain('sleep');
  // Calories are told once the day is over, and too few is not the goal.
  const eats = (kcal: number) => on(freshState(today), today, act.addPlate({ id: 'p', meal: 'Lunch', look: 'wait' }), act.answerPlate('p', [{ ...egg, kcal }])).days[today]!;
  expect([1000, 1200, 1650, 1700].map((k) => reachedOf(eats(k), true).includes('kcal'))).toEqual([false, true, true, false]);
  expect(reachedOf(eats(1500), false)).toEqual([]);
});
test('a month tells how much there was of one thing, without today in the average', () => {
  const day = addDays(today, -1);
  const s = on(on(on(freshState(day), day, act.addWater(3000)), addDays(today, -2), act.addWater(1000)), today, act.addWater(250));
  expect(monthAmounts(s, today, today, 'Water')).toEqual({ average: 2000, met: 1 });
  expect(monthAmounts(s, today, today, 'Caffeine')).toEqual({ average: 0, met: 2 });
  expect(monthAmounts(s, today, today, 'Steps')).toEqual({ average: null, met: 0 });
  expect([amountOf(s.days[day], 'Sugar'), amountOf(undefined, 'Water')]).toEqual([null, null]);
});
test('a month adds up', () => {
  const sample = sampleState(today);
  expect(firstDay(sample)).toBe(addDays(today, -17));
  const sums = monthSums(sample, today);
  expect(sums.days).toBe(16);
  expect(sums.workouts).toBeGreaterThan(3);
  expect(sums.sleepMin).toBeGreaterThan(300);
  expect(monthSums(sample, '2025-01-01')).toEqual({ days: 0, workouts: 0, sleepMin: null });
});
test('a photo that waited becomes the food of its meal, and only once', () => {
  const before = addDays(today, -2);
  const kept = on(freshState(today), before, act.addPlate({ id: 'photo1', meal: 'Dinner', look: 'wait' }), act.addPlate({ id: 'photo2', meal: 'Lunch', look: 'wait' }));
  expect(logged(kept.days[before])).toBe(true);
  const read = on(kept, before, act.answerPlate('photo1', [egg, egg]), act.answerPlate('photo1', [egg]), act.answerPlate('photo2', []));
  const d = dayOf(read, before);
  expect(d.meals.Dinner?.map((f) => f.id)).toEqual(['photo1-0', 'photo1-1']);
  expect(d.plates).toEqual([{ id: 'photo1', meal: 'Dinner' }, { id: 'photo2', meal: 'Lunch', look: 'none' }]);
  expect(read.days[today]).toBe(kept.days[today]);
  expect(dayOf(on(read, before, act.removePlate('photo1')), before)).toMatchObject({ plates: [{ id: 'photo2' }], meals: d.meals });
});
test('a workout forgotten goes in without starting a clock', () => {
  const day = addDays(today, -1);
  const s = on(freshState(today), day, act.tickExercises('lower', ['l1a', 'l4'], true));
  const x = dayOf(s, day).lifts.lower!;
  expect(x.clock).toEqual({ bankedMs: 0, startedAt: null });
  expect(x.sets.l1a!.every((q) => q.done) && x.sets.l4!.every((q) => q.done)).toBe(true);
  expect(x.sets.l2a!.some((q) => q.done)).toBe(false);
  expect(dayOf(on(s, day, act.tickExercises('lower', ['l1a'], false)), day).lifts.lower!.sets.l1a!.some((q) => q.done)).toBe(false);
});
test('cardio forgotten fills the plan when it was long enough', () => {
  const s = freshState(today);
  expect(dayOf(on(s, today, act.logPast('Bike', 'Z2', 60)), today).cardio[0]).toMatchObject({ activity: 'Bike', minutes: 60, plan: { slot: 'day1' } });
  const short = dayOf(on(s, today, act.logPast('Stairs', 'VO2', 3)), today).cardio[0];
  expect(short).toMatchObject({ title: 'Stairs', effort: 'Hard' });
  expect(short?.plan).toBeUndefined();
});
