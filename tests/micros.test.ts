import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { bloodRows } from '@/domain/blood';
import { bodyGoal } from '@/domain/body';
import { addDays } from '@/domain/dates';
import { emptyDay } from '@/domain/day';
import { settledState as freshState } from './start';
import { microsOf, microWeek } from '@/domain/micros';
import { NO_MACROS } from '@/domain/nutrition';
import { readSave } from '@/domain/save';
import type { FoodEntry, HorizonState } from '@/domain/types';
import { readItems } from '@/ports/meals';

const D0 = '2026-12-14';
const eat = (name: string, grams: number, more: Partial<FoodEntry> = {}): FoodEntry => ({ id: `${name}${grams}`, name, grams, source: 'TACO', ...NO_MACROS, ...more });
const on = (days: Record<string, FoodEntry[]>): HorizonState => { const s = freshState(D0); return { ...s, days: Object.fromEntries(Object.entries(days).map(([d, Lunch]) => [d, { ...emptyDay(s.targets), meals: { Lunch } }])) }; };

describe('fibre, calcium and iron', () => {
  test('come from the table by name, or from the food itself, in its own amount', () => {
    expect(microsOf(eat('Pinto beans, cooked', 200))).toEqual({ fibre: 17, calcium: 54, iron: 2.6 });
    expect(microsOf(eat('Box from the shop', 50, { micros: { fibre: 4, calcium: 100, iron: 1 } }))).toEqual({ fibre: 2, calcium: 50, iron: 0.5 });
    expect(microsOf(eat('Who knows', 50))).toBeNull();
  });
  test('are averaged over the days with food before today', () => {
    const s = on({ [D0]: [eat('Rolled oats', 100)], [addDays(D0, -1)]: [eat('Pinto beans, cooked', 100), eat('Who knows', 10)], [addDays(D0, -3)]: [eat('Whole milk', 200)], [addDays(D0, -9)]: [eat('Almonds', 500)] });
    const week = microWeek(s, D0);
    expect([week.days, week.unknown]).toEqual([2, 1]);
    expect(week.average.fibre).toBeCloseTo(4.25);
    expect(week.average.calcium).toBeCloseTo((27 + 226) / 2);
    expect(week.from).toMatchObject({ fibre: ['Pinto beans, cooked'], calcium: ['Whole milk', 'Pinto beans, cooked'] });
    expect(microWeek(freshState(D0), D0).days).toBe(0);
  });
  test('an answer of Claude is kept per 100 g', () => {
    const [item] = readItems({ items: [{ name: 'Beans', grams: 200, kcal: 150, protein: 9, carbs: 27, fat: 1, sugar: 0, fibre: 17, calcium: 54, iron: 2.6 }] });
    expect(item?.micros?.fibre).toBeCloseTo(8.5);
    expect(readItems({ items: [{ name: 'Beans', grams: 200 }] })[0]?.micros).toBeUndefined();
  });
});
test('blood tests sit in order, one a day, each marker beside its earlier result', () => {
  const run = (s: HorizonState, ...a: act.Action[]) => a.reduce((x, f) => f(x, { today: D0, now: 0 }), s);
  let s = run(freshState(D0), act.logBlood({ date: D0, vitD: 28, ferritin: 35 }), act.logBlood({ date: '2026-06-01', vitD: 22 }));
  expect(s.bloods.map((b) => b.date)).toEqual(['2026-06-01', D0]);
  expect(bloodRows(s.bloods)).toMatchObject([{ id: 'vitD', now: 28, before: { value: 22, on: '2026-06-01' } }, { id: 'ferritin', now: 35 }]);
  expect(bloodRows(s.bloods)[1]?.before).toBeUndefined();
  s = run(s, act.logBlood({ date: D0, vitD: 30 }));
  expect(s.bloods).toHaveLength(2);
  expect(run(s, act.logBlood({ date: D0 })).bloods).toHaveLength(1);
  const { bloods: _none, ...old } = JSON.parse(JSON.stringify(s));
  expect(readSave(old, D0)?.bloods).toEqual([]);
});
test('fat and lean goals follow from the weight goal and the first assessment', () => {
  const first = { method: 'BIA' as const, date: D0, weightKg: 70, fatPct: 30, fatKg: 21, leanKg: 49 };
  expect(bodyGoal(first, 60)).toEqual({ leanKg: 46.5, fatPct: expect.closeTo(22.5) });
  expect(bodyGoal({ ...first, weightKg: 58, leanKg: 45 }, 60)?.leanKg).toBe(45);
  expect([bodyGoal(undefined, 60), bodyGoal(first, 0)]).toEqual([undefined, undefined]);
});
