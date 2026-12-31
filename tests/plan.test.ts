import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { HOW_TO, VIDEOS } from '@/domain/catalog/howto';
import { FIVE_K_WEEKS, PLAN_SLOTS, RUN_PLAN, slotsFor, weekFor } from '@/domain/catalog/running';
import { addDays } from '@/domain/dates';
import { planWeek, weekView } from '@/domain/run';
import { repsOf, SPLITS, splitOf } from '@/domain/catalog/workouts';
import { CAN_MG, dayOf, medsDue, plannedSets, roomForCan, sessionCounts } from '@/domain/day';
import { settledState as freshState } from './start';
import { readSave } from '@/domain/save';

const D0 = '2026-12-14';
test('the plan alternates in pairs, and every exercise can be looked up', () => {
  expect(SPLITS.map((s) => [s.id, s.groups.length, plannedSets(s.id)])).toEqual([['upper', 4, 24], ['lower', 4, 21]]);
  expect(splitOf('lower').groups.at(-1)).toHaveLength(1);
  for (const e of SPLITS.flatMap((s) => s.exercises)) {
    expect(HOW_TO[e.id], e.name).toBeDefined();
    expect(VIDEOS[e.id], e.name).toBeDefined();
  }
  expect([repsOf(splitOf('upper').exercises[0]!), repsOf(splitOf('lower').exercises[0]!)]).toEqual(['12–15', '15']);
});
test('caffeine stops at 400 mg a day', () => {
  const s = Array.from({ length: 7 }).reduce<ReturnType<typeof freshState>>((x) => act.addCan('10:00')(x, { today: D0, now: 0 }), freshState(D0));
  expect([dayOf(s, D0).cans.length * CAN_MG, roomForCan(dayOf(s, D0))]).toEqual([400, false]);
});
test('a save from the four workouts keeps its history and moves to the two', () => {
  const set = (done: boolean) => ({ kg: 12, reps: 10, done });
  const lift = (id: string, done: boolean) => ({ sets: { [id]: [set(done), set(done), set(done)] }, clock: { bankedMs: 60_000, startedAt: null }, stretch: true, cardio: {} });
  const { edition: _new, ...old } = { ...freshState(D0), split: 'lower-b', restSec: 90, days: { '2026-12-12': { lifts: { 'upper-a': lift('ua1', true), 'upper-b': lift('ub1', true) } }, [D0]: { lifts: { 'lower-b': lift('lb1', false) } } } };
  const s = readSave(JSON.parse(JSON.stringify(old)), D0)!;
  expect([s.split, s.restSec, s.edition]).toEqual(['lower', 0, 9]);
  const past = dayOf(s, '2026-12-12').lifts;
  expect([Object.keys(past), Object.keys(past.upper!.sets), sessionCounts(past.upper)]).toEqual([['upper'], ['ua1', 'ub1'], true]);
  // A workout already open today gets the new exercises and keeps its clock.
  const open = act.openSession(s, 'lower', D0);
  expect([Object.keys(open.sets).length, open.clock.bankedMs, open.stretch]).toEqual([7, 60_000, true]);
  const chosen = readSave({ ...JSON.parse(JSON.stringify(s)), restSec: 90 }, D0)!;
  expect(chosen.restSec).toBe(90);
});
describe('the running plan', () => {
  test('goes from 5K to 18 km, with only Sunday growing and a lighter week in every four', () => {
    const later = RUN_PLAN.slice(FIVE_K_WEEKS);
    expect([RUN_PLAN.length, later.length, later.at(-1)?.long?.km]).toEqual([36, 24, 18]);
    expect(RUN_PLAN.map((w) => w.week)).toEqual(Array.from({ length: 36 }, (_, i) => i + 1));
    expect(new Set(later.map((w) => w.minutes)).size).toBe(1);
    const best = [0];
    for (const w of later) { const km = w.long!.km; expect(km).toBeLessThanOrEqual(Math.max(...best) + (best.length === 1 ? 6 : 2)); best.push(km); }
    for (let i = 3; i < 23; i += 4) expect(later[i]!.long!.km).toBeLessThan(later[i - 1]!.long!.km);
  });
  test('cardio follows lifting, and only the long run is on a Sunday', () => {
    const days = (week: number) => slotsFor(week).map((x) => x.weekday);
    expect([days(1), days(FIVE_K_WEEKS), days(FIVE_K_WEEKS + 1)]).toEqual([[0, 1, 3, 4], [0, 1, 3, 4], [0, 1, 3, 6]]);
  });
  test('the long run belongs to Sunday alone', () => {
    const [day1, , , day3] = PLAN_SLOTS;
    const week = planWeek(20);
    expect([weekFor(week, day1!).minutes, weekFor(week, day3!).minutes]).toEqual([week.minutes, week.long!.minutes]);
    const s = { ...freshState(D0), run: { week: 20, monday: D0, repeat: false } };
    const short = act.logPlanned(day3!, week, 40)(s, { today: D0, now: 0 });
    expect(short.days[D0]?.cardio[0]?.plan).toBeUndefined();
  });
});
test('play shows up on the week, and only counts for what it felt like', () => {
  const base = freshState(D0);
  const after = (zone: 'Light' | 'Z2' | 'VO2') => weekView(act.logPlay('Beat Saber', 25, zone)(base, { today: D0, now: 0 }), D0, 0);
  expect((['Light', 'Z2', 'VO2'] as const).map((z) => [after(z).easyMin, after(z).hardMin, after(z).slots.filter((x) => x.log).length])).toEqual([[0, 0, 0], [25, 0, 0], [0, 25, 0]]);
  expect(after('Light').play).toMatchObject({ activity: 'Beat Saber', minutes: 25 });
});
test('meds are listed only on their own days', () => {
  const s = { ...freshState(D0), meds: freshState(D0).meds.map((m) => ({ ...m, remind: true })) };
  const days = (id: string) => [0, 1, 2, 3, 4, 5, 6].filter((i) => medsDue(s, addDays(D0, i)).some((m) => m.id === id));
  expect([days('magnesium'), days('multi'), days('vitd')]).toEqual([[1, 3, 5], [0, 1, 3, 4], [0, 1, 2, 3, 4, 5, 6]]);
});
test('a med that was off stays off', () => { expect(medsDue(freshState(D0), D0).map((m) => m.id)).not.toContain('multi'); });
test('meds follow the clock, whatever order they were added in', () => {
  const s = freshState(D0);
  const late = { ...s, meds: s.meds.map((m) => (m.id === 'vitd' ? { ...m, time: '22:30' } : m)) };
  expect(medsDue(late, D0).at(-1)?.id).toBe('vitd');
});
