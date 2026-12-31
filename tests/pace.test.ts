import { BEATS, beatZone, ringZone, WII } from '@/domain/catalog/games';
import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { weeklyRate, trend } from '@/domain/body';
import { PLAN_SLOTS } from '@/domain/catalog/running';
import { lengthOf, planFor, ROUTINES, routineOf } from '@/domain/catalog/cardio';
import { addDays, lastDays } from '@/domain/dates';
import { dayOf } from '@/domain/day';
import { freshState } from '@/domain/defaults';
import { dieOf, FRESH_SKILL, reach, stepInDie } from '@/domain/game/skills';
import { ALL_FOODS, FOODS } from '@/domain/catalog/foods';
import { TACO } from '@/domain/catalog/taco';
import { estimateFromText, searchFoods } from '@/domain/nutrition';
import { doneOn, isHard, kmAt, kmOf, runOn, speedsOn } from '@/domain/pace';
import { planWeek, slotFor } from '@/domain/run';
import type { HorizonState } from '@/domain/types';

const D0 = '2026-12-14';
const run = (s: HorizonState, ...list: act.Action[]) => list.reduce((x, a) => a(x, { today: D0, now: 1000 }), s);
const slot = (id: string) => PLAN_SLOTS.find((x) => x.id === id)!;

describe('distance and effort from speed', () => {
  test('kilometres follow time and speed', () => {
    expect([kmOf(30, 6), kmOf(25, 7.5)]).toEqual([3, 3.1]);
    const { plan } = ROUTINES[0];
    const whole = kmAt(plan, lengthOf(plan));
    expect(kmAt(plan, 0)).toBe(0);
    expect(kmAt(plan, plan.warm.sec)).toBeCloseTo((plan.warm.sec / 3600) * plan.warm.a);
    expect(kmAt(plan, lengthOf(plan) + 600)).toBeCloseTo(whole);
  });
  test('faster or steeper than her jog is hard', () => {
    expect([isHard(7, 0, 7), isHard(9, 0, 7), isHard(5.5, 12, 7), isHard(5, 0, 7)]).toEqual([false, true, true, false]);
  });
  test('runs stay runs, and the hard day starts on the stairs', () => {
    const s = freshState(D0);
    expect([runOn(s, slot('day1')), runOn(s, slot('hard'))]).toEqual(['Treadmill', 'Stairs']);
    expect([1, 2, 3].map((week) => runOn(s, slot('hard'), week))).toEqual(['Stairs', 'Bike', 'Stairs']);
    // A save from when Wednesday could be a bike goes back to running.
    expect(runOn({ ...s, runOn: { day2: 'Bike' as never } }, slot('day2'))).toBe('Treadmill');
    const faster = run(s, act.setSpeeds('Stairs', { fast: 2, easy: 1.2 }));
    expect([speedsOn(faster, 'Stairs').fast.a, speedsOn(faster, 'Bike').fast.a, speedsOn(faster, 'Street')]).toEqual([2, 8, speedsOn(s, 'Treadmill')]);
    const street = run(s, act.setRunOn('day1', 'Street'));
    expect([runOn(street, slot('day1')), runOn(street, slot('day2'))]).toEqual(['Street', 'Treadmill']);
    expect([doneOn(slot('day1'), 'Street'), doneOn(slot('hard'), 'Bike')]).toEqual([{ activity: 'Walk / Jog', surface: 'Street' }, { activity: 'Bike' }]);
  });
});
describe('what she did, not only what was planned', () => {
  test('a run logged by hand fills its place in the week, a much shorter one is only minutes', () => {
    const s = freshState(D0);
    const week = planWeek(1);
    const full = run(s, act.logPlanned(slot('day1'), week, week.minutes, { surface: 'Street', km: 2.5 }));
    expect(dayOf(full, D0).cardio[0]).toMatchObject({ km: 2.5, surface: 'Street', effort: 'Easy', plan: { slot: 'day1', week: 1 } });
    expect(slotFor(full, D0, 'Z2', week.minutes)?.id).toBe('day2');
    expect(dayOf(run(s, act.logPlanned(slot('hard'), week, 5)), D0).cardio[0]).toMatchObject({ effort: 'Hard' });
    expect(dayOf(run(s, act.logPlanned(slot('hard'), week, 5)), D0).cardio[0]?.plan).toBeUndefined();
    expect(slotFor(s, D0, 'Z2', 5)).toBeUndefined();
  });
  test('parts she skipped are taken off', () => {
    const s = run(freshState(D0), act.skipPart(60, 0.1));
    expect(s.live).toBeNull();
    const live = run({ ...s, live: { on: D0, slot: 'day1', week: 1, watch: { bankedMs: 0, startedAt: 0 } } }, act.skipPart(60, 0.1), act.skipPart(30, 0.05));
    expect(live.live?.skipped).toBe(90);
    expect(live.live?.skippedKm).toBeCloseTo(0.15);
    const after = run(live, act.endRun, act.logPlanned(slot('day1'), planWeek(1), 20));
    expect(run(after, act.removeCardio(addDays(D0, -3), 'x'))).toEqual(after);
  });
});
test('a machine keeps the numbers she set', () => {
  const r = ROUTINES[0];
  const mine = { ...r.plan, rounds: 3 };
  const s = run(freshState(D0), act.setCardioPlan(r.id, mine));
  expect([planFor(s, r).rounds, planFor(run(s, act.setCardioPlan(r.id, null)), r), routineOf(r.id), routineOf('none')]).toEqual([3, r.plan, r, undefined]);
});
test('small helpers', () => {
  expect(lastDays(D0, 2)).toEqual(['2026-12-13', D0]);
  expect(weeklyRate(trend([]))).toBeNull();
  expect([dieOf(FRESH_SKILL), stepInDie(FRESH_SKILL)]).toEqual(['d4', 0]);
  expect(reach(FRESH_SKILL)).toBeGreaterThan(0);
});
describe('the TACO table', () => {
  test('is whole, and every row makes sense', () => {
    expect(ALL_FOODS.length).toBe(FOODS.length + TACO.length);
    expect(TACO.length + FOODS.filter((f) => f.source === 'TACO').length).toBe(591);
    for (const row of TACO) {
      expect(row, row[0]).toHaveLength(10);
      expect(row.slice(7).every((x) => Number(x) >= 0), row[0]).toBe(true);
      const [kcal = NaN, protein = NaN, carbs = NaN, fat = NaN, sugar = NaN] = row.slice(2).map((x) => Number(x.replace('~', '')));
      expect(kcal >= 0 && kcal <= 900 && protein + carbs + fat <= 103 && sugar <= carbs, row.join('|')).toBe(true);
    }
    expect(new Set(ALL_FOODS.map((f) => f.name)).size).toBe(ALL_FOODS.length);
    expect(new Set(ALL_FOODS.map((f) => f.id)).size).toBe(ALL_FOODS.length);
  });
  test('sweets carry an estimate of their added sugar, fruit does not, and it says so once logged', () => {
    const food = (name: string) => ALL_FOODS.find((f) => f.name === name)!;
    expect(food('Quindim')).toMatchObject({ approx: true, per100: { sugar: 40 } });
    for (const plain of ['Fig, raw', 'Biscuit, sweet cassava starch', 'Chocolate, milk, sugar free']) expect(food(plain)).toMatchObject({ per100: { sugar: 0 } });
    expect(food('Fig, raw').approx).toBeUndefined();
    expect(estimateFromText('quindim 50 g')[0]).toMatchObject({ approx: true, sugar: 20 });
    expect(estimateFromText('banana prata')[0]).not.toHaveProperty('approx');
  });
  test('everyday foods come first, and whole beginnings before the inside of a word', () => {
    expect(searchFoods('')).toHaveLength(FOODS.length);
    expect(searchFoods('jabuticaba')[0]).toMatchObject({ source: 'TACO', portion: 100 });
    expect(searchFoods('feijao')[0]?.name).toBe('Pinto beans, cooked');
    expect(searchFoods('uva')[0]?.name).toMatch(/^Grapes/);
    expect(estimateFromText('200 g feijoada')[0]).toMatchObject({ name: 'Feijoada', grams: 200 });
  });
});

test('what was played says how hard it was', () => {
  expect(BEATS.map(beatZone)).toEqual(['Light', 'Light', 'Z2', 'VO2', 'VO2']);
  expect([5, 15, 30].map(ringZone)).toEqual(['Light', 'Z2', 'VO2']);
  expect(WII.find((w) => w.name === 'Boxing')?.zone).toBe('Z2');
});

test('one run a week is suggested outside, and her own pick wins', () => {
  const where = (week: number, runOnPick = {}) => PLAN_SLOTS.filter((x) => x.zone === 'Z2').map((x) => runOn({ run: { week, monday: '2026-01-05', repeat: false }, runOn: runOnPick }, x));
  expect(where(8)).toEqual(['Treadmill', 'Treadmill', 'Treadmill']);
  expect(where(9)).toEqual(['Treadmill', 'Street', 'Treadmill']);
  expect(where(13)).toEqual(['Treadmill', 'Treadmill', 'Street']);
  expect(where(13, { day3: 'Treadmill' })).toEqual(['Treadmill', 'Treadmill', 'Treadmill']);
});
