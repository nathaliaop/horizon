import { expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { addDays } from '@/domain/dates';
import { settledState as freshState } from './start';
import { eatMore, keepAsk, keepView, loseAgain, startKeep } from '@/domain/keep';
import { readSave } from '@/domain/save';
import type { HorizonState } from '@/domain/types';

const D0 = '2027-10-04';
const at = (n: number) => ({ today: addDays(D0, n), now: 0 });
/** A weigh-in every four days, starting on day `from`. */
const weigh = (s: HorizonState, from: number, kgs: readonly number[]) => kgs.reduce((x, kg, i) => act.logWeight(kg)(x, at(from + i * 4)), s);

test('keeping waits for her answer once the weekly average reaches the goal, and changes no calories', () => {
  const far = weigh(freshState(D0), 0, [69, 68, 66]);
  // One light day is not the average yet, so there is no question.
  expect([keepAsk(far, at(8).today), keepAsk(act.logWeight(64.9)(far, at(9)), at(9).today), startKeep(far, at(8))]).toEqual([null, null, far]);
  const there = weigh(far, 12, [65.4, 64.9, 64.6, 64.5]);
  expect([there.profile.keep, keepAsk(there, at(24).today)]).toEqual([undefined, 'keep']);
  const kept = startKeep(there, at(24));
  expect([kept.profile.keep, kept.targets.kcal]).toEqual([{ since: at(24).today, kcal: 1500 }, 1500]);
  expect(readSave(JSON.parse(JSON.stringify(kept)), at(24).today)?.profile.keep).toEqual(kept.profile.keep);
  // The dot follows the button: there for more calories, gone while it waits.
  expect([keepAsk(kept, at(24).today), keepAsk(eatMore(kept, at(24)), at(24).today)]).toEqual(['more', null]);
  // A lower goal means losing again, a higher one a higher range.
  const goal = (goalKg: number) => act.setProfile({ goalKg })(kept, at(24)).profile.keep;
  expect([goal(63), goal(67)]).toEqual([undefined, kept.profile.keep]);
});
test('calories go up by a tap, then two weeks go by before the next look', () => {
  const kept = startKeep(weigh(freshState(D0), 0, [69, 67.5, 66.5, 65.5, 64.8, 64.4]), at(20));
  expect(keepView(kept, at(20).today)).toMatchObject({ says: 'losing', low: 63, high: 67 });
  const more = eatMore(kept, at(20));
  expect([more.targets.kcal, more.targets.carbs, more.targets.protein, more.days[at(20).today]?.targets.kcal]).toEqual([1600, 155, 130, 1600]);
  expect(keepView(more, at(21).today)).toMatchObject({ says: 'wait', next: at(34).today });
  // The kilos lost before the change do not count any more.
  const says = (kgs: readonly number[]) => keepView(weigh(more, 24, kgs), at(37).today).says;
  expect([says([64.4, 64.4, 64.4, 64.4]), says([64.4, 63.9, 63.5, 63.1]), says([64.4, 65, 65.5, 66]), says([62.5, 62.5, 62.5, 62.5])]).toEqual(['steady', 'losing', 'rising', 'below']);
  expect(keepView(more, at(60).today).says).toBe('few');
});
test('over the range it says so, and one tap goes back to losing with the calories from before', () => {
  const more = eatMore(eatMore(startKeep(weigh(freshState(D0), 0, [69, 64.8, 64.8]), at(8)), at(8)), at(22));
  const up = weigh(more, 24, [67.5, 67.6]);
  expect([up.targets.kcal, keepView(up, at(28).today).says]).toEqual([1700, 'above']);
  const back = loseAgain(up, at(28));
  expect([back.targets.kcal, back.targets.carbs, back.profile.keep]).toEqual([1500, 130, undefined]);
  expect(eatMore(back, at(28))).toBe(back);
});
