import { RUN_PLAN } from '@/domain/catalog/running';
import { guideFor } from '@/domain/guided';
import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { DIALS, lengthOf, planFor, ROUTINES, stepAt, stepsOf } from '@/domain/catalog/cardio';
import { afterLiftMinutes, dayOf } from '@/domain/day';
import { freshState } from '@/domain/defaults';
import { readSave } from '@/domain/save';

const D0 = '2026-12-25';
const at = (now: number) => ({ today: D0, now });
const [first] = ROUTINES;

describe('cardio plans', () => {
  test('every number fits its machine, and intervals really alternate', () => {
    for (const r of ROUTINES) {
      for (const s of stepsOf(r.plan)) for (const d of DIALS[r.machine]) expect(s[d.key], r.id).toBeLessThanOrEqual(d.max);
      if (r.plan.slow) expect(r.plan.main.a, r.id).toBeGreaterThan(r.plan.slow.a);
    }
    expect(stepsOf(first.plan).map((s) => s.kind).slice(0, 4)).toEqual(['warm', 'fast', 'slow', 'fast']);
  });
  test('the clock finds its step, up to the end', () => {
    expect(stepAt(first.plan, 0)).toMatchObject({ index: 0, left: 180, next: { kind: 'fast' } });
    expect(stepAt(first.plan, 180)).toMatchObject({ index: 1, left: 60, step: { a: 7.5, round: 1 } });
    expect(stepAt(first.plan, lengthOf(first.plan) - 1)).toMatchObject({ left: 1, next: null });
    expect(stepAt(first.plan, lengthOf(first.plan))).toBeNull();
  });
  test('machine time from older saves still counts as easy minutes', () => {
    const s = act.addMachineTime('upper', first.id, 20)(freshState(D0), at(0));
    expect(afterLiftMinutes(dayOf(s, D0), 90_000)).toBe(20);
  });
  test('two speeds drive every run', () => {
    const s = act.setSpeeds('Street', { fast: 8, easy: 5.5 })(freshState(D0), at(0));
    const guide = guideFor(s, RUN_PLAN[0], 'Z2');
    expect([guide.main.a, guide.slow?.a, guide.warm.a]).toEqual([8, 5.5, 5.5]);
    expect(act.setSpeeds('Treadmill', null)(s, at(0)).cardioPlans).toEqual({});
  });
  test('her own numbers replace the suggestion until she goes back', () => {
    const mine = { ...first.plan, rounds: 8 };
    const s = act.setCardioPlan(first.id, mine)(freshState(D0), at(0));
    expect(planFor(s, first).rounds).toBe(8);
    expect(planFor(act.setCardioPlan(first.id, null)(s, at(0)), first)).toBe(first.plan);
  });
  test('a save from before the plans still opens', () => {
    const { cardioPlans: _gone, ...old } = freshState(D0);
    expect(readSave(old, D0)?.cardioPlans).toEqual({});
  });
});

test('a guided run is as long as the plan says, and hard days carry no speed', () => {
  const s = { cardioPlans: {} };
  expect(lengthOf(guideFor(s, RUN_PLAN[0], 'Z2'))).toBe(600 + 6 * 150);
  expect(lengthOf(guideFor(s, RUN_PLAN[10]!, 'Z2'))).toBe(600 + 1200);
  expect(guideFor(s, RUN_PLAN[0], 'Z2').main.a).toBeGreaterThan(guideFor(s, RUN_PLAN[0], 'Z2').warm.a);
  expect(stepsOf(guideFor(s, RUN_PLAN[0], 'VO2')).every((x) => x.a === 0)).toBe(true);
});
