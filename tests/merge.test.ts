import { expect, test } from 'vitest';
import { merge, same } from '@/domain/merge';

test('what each device did since they last met is kept', () => {
  const egg = { id: 'a', name: 'Egg' }, rice = { id: 'b', name: 'Rice' }, tea = { id: 'c', name: 'Tea' };
  const base = { goal: 1, days: { mon: { water: 250, meds: ['x'], meals: { Lunch: [egg] } } } };
  const mine = { goal: 2, days: { mon: { water: 250, meds: ['x', 'y'], meals: { Lunch: [egg, rice] } }, tue: { water: 500 } } };
  const theirs = { goal: 1, days: { mon: { water: 750, meds: ['z'], meals: { Lunch: [tea] } } } };
  const both = merge(base, mine, theirs) as typeof mine;
  expect(both).toEqual({ goal: 2, days: { mon: { water: 750, meds: ['z', 'y'], meals: { Lunch: [tea, rice] } }, tue: { water: 500 } } });
});
test('the same thing changed twice keeps mine, and a change beats a removal', () => {
  expect(merge({ a: 1, sets: [true, false] }, { a: 2, sets: [true, true] }, { a: 3, sets: [false, false] })).toEqual({ a: 2, sets: [true, true] });
  expect(merge({ d: { w: 1 } }, {}, { d: { w: 2 } })).toEqual({ d: { w: 2 } });
  expect(merge({ d: { w: 1 }, e: 1 }, {}, { d: { w: 1 }, e: 1 })).toEqual({});
});
test('a device that never met the cloud only adds what the cloud lacks', () => {
  expect(merge({}, { goal: 65, days: { mon: 1 } }, { goal: 60, days: { mon: 2, tue: 3 } })).toEqual({ goal: 65, days: { mon: 1, tue: 3 } });
});
test('the order of keys and missing values change nothing', () => {
  expect([same({ a: 1, b: [1, { c: 2 }] }, { b: [1, { c: 2 }], a: 1 }), same({ a: undefined }, {}), same([1], [1, 2]), same({ a: 1 }, null)]).toEqual([true, true, false, false]);
});
