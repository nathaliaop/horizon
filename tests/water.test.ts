import { expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { restOn } from '@/domain/catalog/workouts';
import { brewOf } from '@/domain/catalog/meds';
import { daysOf } from '@/domain/day';
import { settledState as freshState } from './start';
import { readSave } from '@/domain/save';
import { idealWater } from '@/domain/water';

const D0 = '2026-12-01';
test('the water goal follows the last weight, until she picks her own', () => {
  const at = { today: D0, now: 0 };
  const fresh = act.addWater(250)(freshState(D0), at);
  expect([fresh.targets.waterMl, idealWater(fresh)]).toEqual([2750, null]);
  const lighter = act.logWeight(75, D0)(fresh, at);
  expect([lighter.targets.waterMl, lighter.days[D0]?.targets.waterMl]).toEqual([2250, 2250]);
  expect([50, 90, 120].map((kg) => idealWater(act.logWeight(kg)(fresh, at)))).toEqual([2000, 2750, 3000]);
  // An old weight added late changes nothing.
  expect(act.logWeight(100, '2026-11-01')(lighter, at).targets.waterMl).toBe(2250);
  const own = act.setTargets({ waterMl: 3500 })(act.setWaterByWeight(false)(lighter, at), at);
  expect(act.logWeight(90, D0)(own, at).targets.waterMl).toBe(3500);
  expect(act.setWaterByWeight(true)(own, at).targets.waterMl).toBe(2250);
});
test('rest follows the day, and the workout on any other', () => {
  expect([0, 1, 3, 4].map((d) => restOn(d, 'upper'))).toEqual([90, 180, 90, 180]);
  expect([restOn(5, 'upper'), restOn(2, 'lower')]).toEqual([90, 180]);
});
test('a med gets its elixir, its skill and its days, and old schedules are read', () => {
  expect([brewOf('Magnésio'), brewOf('Vitamina D3').skill, brewOf('Whey isolado').elixir]).toEqual([{ elixir: 'Moonstone Drops', skill: 'perception' }, 'vigor', 'Liquid Armor']);
  expect(brewOf('Xyz')).toEqual(brewOf(' xyz '));
  const s = freshState(D0);
  const old = readSave(JSON.parse(JSON.stringify({ ...s, meds: ['Daily', 'Daily, with meal', 'Tue, Thu, Sat', 'Training days'].map((schedule, i) => ({ id: `m${i}`, name: 'A', schedule, time: '08:00', elixir: 'E', skill: 'vigor', remind: true })) })), D0)!;
  expect(old.meds.map((m) => daysOf(m))).toEqual(['Daily', 'Daily', 'Tue, Thu, Sat', 'Training days']);
  expect(act.updateMed('m0', { days: [6] })(s, { today: D0, now: 0 }).meds).toHaveLength(5);
  expect(act.updateMed('m0', { days: [6] })(old, { today: D0, now: 0 }).meds[0]).toMatchObject({ name: 'A', days: [6] });
});
