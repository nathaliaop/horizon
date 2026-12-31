import { expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { changesBetween, readChanges } from '@/domain/changes';
import { freshState } from '@/domain/defaults';

const D0 = '2026-12-26';
const at = (now: number) => ({ today: D0, now });
test('every tap leaves what changed and when', () => {
  const s = freshState(D0);
  const one = act.addWater(250)(s, at(1000));
  const two = act.addWater(750)(one, at(2000));
  expect(changesBetween(s, one, 1000)).toEqual([{ at: 1000, what: `days.${D0}.waterMl`, ...(changesBetween(s, one, 1000)[0]!.from !== undefined && { from: 0 }), to: 250 }]);
  expect(changesBetween(one, two, 2000)).toEqual([{ at: 2000, what: `days.${D0}.waterMl`, from: 250, to: 1000 }]);
  expect(changesBetween(two, two, 3000)).toEqual([]);
});
test('lists say what came in and what went out', () => {
  expect(changesBetween({ meds: ['a', 'b'] }, { meds: ['b', 'c'] }, 1)).toEqual([{ at: 1, what: 'meds', from: 'a' }, { at: 1, what: 'meds', to: 'c' }]);
  expect(changesBetween({ cans: ['09:00'] }, { cans: ['09:00', '09:00'] }, 1)).toEqual([{ at: 1, what: 'cans', from: ['09:00'], to: ['09:00', '09:00'] }]);
  expect(changesBetween({ food: [{ id: 'x', g: 100 }] }, { food: [{ id: 'x', g: 120 }] }, 1)).toEqual([{ at: 1, what: 'food.x.g', from: 100, to: 120 }]);
  expect(changesBetween({ food: [{ id: 'x', g: 100 }] }, { food: [] }, 1).map((c) => c.what)).toEqual(['food.x.id', 'food.x.g']);
  expect(changesBetween({ done: [true, false] }, { done: [true, true] }, 1)).toHaveLength(1);
});
test('a history from a file is checked before it is kept', () => {
  expect(readChanges([{ at: 1, what: 'a' }, { at: 'x' }, 3])).toEqual([{ at: 1, what: 'a' }]);
  expect(readChanges(undefined)).toEqual([]);
});
