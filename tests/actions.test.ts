import { HOW_TO, VIDEOS, webLink, youtubeId } from '@/domain/catalog/howto';
import { MOBILITY, movesFor, SPLITS, splitOf } from '@/domain/catalog/workouts';
import { morningPlan, moveSets } from '@/domain/day';
import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { bmiTrend, assessmentsOf, goalDate, trend, weeklyRate } from '@/domain/body';
import { addDays } from '@/domain/dates';
import { settledState as freshState } from './start';
import { dayOf } from '@/domain/day';
import { flameLog, flamesAt, heartsOn } from '@/domain/game/readiness';
import { plannedOn, recentCardio } from '@/domain/run';
import type { DayLog, HorizonState } from '@/domain/types';

const D0 = '2026-12-14';
const run = (s: HorizonState, ...list: act.Action[]) => list.reduce((x, a) => a(x, { today: D0, now: 1000 }), s);
const fresh = () => freshState(D0);
const day = (s: HorizonState) => dayOf(s, D0);

describe('one tap, one undo', () => {
  const pairs: Record<string, [act.Action, act.Action]> = {
    water: [act.addWater(250), act.addWater(-250)], med: [act.toggleMed('vitd'), act.toggleMed('vitd')], care: [act.toggleCare('morning'), act.toggleCare('morning')],
    note: [act.toggleNote('Sore'), act.toggleNote('Sore')], can: [act.addCan('10:00'), act.removeCan], mobility: [act.setMove('plank', [true, false]), act.setMove('plank', [false, false])],
    'rest after sets': [act.toggleAutoRest, act.toggleAutoRest], 'repeat week': [act.toggleRepeatWeek, act.toggleRepeatWeek],
    reminder: [act.toggleMedOn('vitd'), act.toggleMedOn('vitd')], clock: [act.pickSplit('lower'), act.pickSplit('upper')],
  };
  for (const [name, [go, back]] of Object.entries(pairs)) test(name, () => {
    const start = run(fresh(), act.addWater(0));
    const after = run(start, go);
    expect(after).not.toEqual(start);
    expect(run(after, back)).toEqual(start);
  });
});
test('actions never change the state they were given', () => {
  const s = fresh();
  const copy = structuredClone(s);
  run(s, act.addWater(250), act.toggleMed('vitd'), act.logWeight(70), act.setTargets({ kcal: 1 }), act.toggleClock('upper'));
  expect(s).toEqual(copy);
});
test('water stays between nothing and six litres', () => {
  expect(day(run(fresh(), act.addWater(-250))).waterMl).toBe(0);
  expect(day(run(fresh(), act.addWater(99_999))).waterMl).toBe(6000);
});
test('food goes in and out by its own id', () => {
  const item = { name: 'Apple', grams: 100, source: 'TACO' as const, kcal: 56, protein: 0, carbs: 15, fat: 0, sugar: 0 };
  const s = run(fresh(), act.addFood('Lunch', [item, item]));
  const [a, b] = day(s).meals.Lunch ?? [];
  expect(a?.id).not.toBe(b?.id);
  expect(day(run(s, act.removeFood('Lunch', a!.id))).meals.Lunch).toEqual([b]);
  expect(run(fresh(), act.removeFood('Lunch', 'x')).days[D0]?.meals.Lunch).toEqual([]);
  const twice = day(run(s, act.resizeFood('Lunch', a!.id, a!.grams * 2))).meals.Lunch![0]!;
  expect([twice.grams, twice.kcal, twice.sugar]).toEqual([a!.grams * 2, a!.kcal * 2, a!.sugar * 2]);
});
test('cardio can be removed from any day', () => {
  const s = run(fresh(), act.logCardio({ title: 'x', zone: 'Z2', activity: 'Bike', minutes: 20, effort: 'Easy', joints: 'Good' }));
  const [log] = recentCardio(s, 5);
  expect(recentCardio(run(s, act.removeCardio(D0, log!.id)), 5)).toEqual([]);
  expect(run(s, act.removeCardio('2020-01-01', log!.id))).toBe(s);
});
test('meds and settings', () => {
  const s = run(fresh(), act.addMed({ name: 'New', elixir: 'E', days: [0, 2], time: '09:00', skill: 'vigor', remind: true }), act.setSettings({ language: 'pt', theme: 'dark' }), act.setProfile({ age: 31 }), act.pickSplit('lower'), act.setRest(180));
  const med = s.meds.at(-1)!;
  expect([med.name, s.settings.language, s.settings.theme, s.profile.age, s.split, s.restSec]).toEqual(['New', 'pt', 'dark', 31, 'lower', 180]);
  expect(run(s, act.removeMed(med.id)).meds).toHaveLength(5);
});
test('a clock left on overnight keeps at most three hours, and the next workout is lined up', () => {
  const s = run(fresh(), act.editSet('upper', 'u1a', 0, { done: true }));
  const next = act.closeOldDays(s, { today: addDays(D0, 1), now: 90_000_000 });
  expect(next.days[D0]?.lifts['upper']?.clock).toEqual({ bankedMs: 3 * 3_600_000, startedAt: null });
  expect(next.split).toBe('lower');
  expect(act.closeOldDays(fresh(), { today: D0, now: 0 })).toEqual(fresh());
});
test('the last set of a workout stops its clock', () => {
  let s = run(fresh(), act.toggleClock('upper'));
  for (const e of splitOf('upper').exercises.map((x) => x.id)) for (const i of [0, 1, 2]) s = run(s, act.editSet('upper', e, i, { done: true }));
  expect(day(s).lifts['upper']?.clock.startedAt).toBeNull();
});
describe('weight', () => {
  const steady = Array.from({ length: 29 }, (_, i) => ({ date: addDays(D0, i), kg: 70 - i * 0.1 }));
  test('pace and arrival date', () => {
    expect(weeklyRate(trend(steady))).toBeCloseTo(-0.63, 1);
    expect(goalDate(trend(steady), 63, addDays(D0, 28))! > addDays(D0, 60)).toBe(true);
  });
  test('no promise without a pace, at the goal, or when it is years away', () => {
    expect(weeklyRate([])).toBeNull();
    expect(goalDate(trend(steady.slice(0, 3)), 63, D0)).toBeNull();
    expect(goalDate(trend(steady), 80, D0)).toBeNull();
    expect(goalDate(trend(steady.map((p, i) => ({ ...p, kg: 70 - i * 0.01 }))), 40, D0)).toBeNull();
  });
  test('methods never mix, and the newest of a day wins', () => {
    const s = run(fresh(), act.logAssessment({ method: 'BIA', weightKg: 70, fatPct: 30 }), act.logAssessment({ method: 'BIA', weightKg: 70, fatPct: 20 }), act.logAssessment({ method: 'Skinfold', weightKg: 70, fatPct: 10 }));
    expect(assessmentsOf(s, 'BIA')).toMatchObject([{ fatPct: 20, fatKg: 14, leanKg: 56 }]);
  });
});
test('hearts are the step days of the week, less the rolls that failed', () => {
  const later = addDays(D0, 7);
  const walked = (n: number, extra: HorizonState = fresh()): HorizonState => ({ ...extra, days: Object.fromEntries(Array.from({ length: 7 }, (_, i) => [addDays(D0, i), { ...day(extra), targets: { ...extra.targets, steps: 8000 }, waterMl: 250, steps: i < n ? 9000 : 7000, checkIn: { mood: 'Low' as const } }])) });
  expect([0, 2, 5, 7].map((n) => heartsOn(walked(n), later).hearts)).toEqual([0, 2, 5, 5]);
  const failed = (on: string): HorizonState => { const s = walked(4); return { ...s, story: { ...s.story, picks: [{ event: 'map', choice: 'study', on, roll: { die: 'd4', face: 1, need: 7, day: { die: 'd4', face: 1 } } }] } }; };
  expect([heartsOn(failed(later), later).hearts, heartsOn(failed(later), later, true).hearts, heartsOn(failed(D0), later).hearts]).toEqual([3, 4, 4]);
  // Nothing is given in advance, and today's own steps wait for tomorrow.
  expect([heartsOn(walked(7), D0).hearts, heartsOn(walked(7), addDays(D0, 1)).hearts]).toEqual([0, 1]);
  expect(flamesAt(flameLog(fresh(), D0), D0)).toBe(0);
});
test('a flame comes from getting back up or a week as good as the last, one a week and three at most', () => {
  const s = fresh();
  const good: Partial<DayLog> = { waterMl: 3000, care: ['morning', 'evening'], mobility: ['plank', 'hip'], meds: s.meds.map((m) => m.id) };
  // D0 is a Monday or not: whole weeks are counted from the next one.
  const plan = (days: string): HorizonState => ({ ...s, days: Object.fromEntries([...days].flatMap((c, i) => (c === '-' ? [] : [[addDays(D0, i), { ...day(s), ...(c === 'g' ? good : { waterMl: 250 }) }]]))) });
  const on = (days: string) => { const p = plan(days); const end = addDays(D0, days.length); return flameLog(p, end); };
  expect(on('ggg')).toEqual([]);
  expect(on('gg-g')).toMatchObject([{ why: 'back', date: addDays(D0, 4) }]);
  expect(on('g-g-g-g')).toHaveLength(1);
  expect(on('b'.repeat(40))).toEqual([]);
  const long = on('g'.repeat(90));
  expect(long.map((m) => m.why)).toEqual(['week', 'week', 'week']);
  expect(flamesAt(long, addDays(D0, 90))).toBe(3);
});

test('a stability move counts once both sets are ticked, and older days still read as done', () => {
  const half = run(fresh(), act.setMove('plank', [true, false]));
  expect([day(half).mobility, moveSets(day(half), 'plank')]).toEqual([[], [true, false]]);
  expect(day(run(half, act.setMove('plank', [true, true]))).mobility).toEqual(['plank']);
  expect(moveSets({ ...day(fresh()), mobility: ['hip'] }, 'hip')).toEqual([true, true]);
});
test('mornings start with two moves, and every 24 done bring one more, up to four', () => {
  const after = (n: number) => { const s = fresh(); return morningPlan({ ...s, days: Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(D0, i), { ...day(s), mobility: ['plank', 'hip'] }])) }, addDays(D0, 400)); };
  expect([0, 23, 24, 48, 200].map(after)).toEqual([{ moves: 2, toNext: 24 }, { moves: 2, toNext: 1 }, { moves: 3, toNext: 24 }, { moves: 4, toNext: null }, { moves: 4, toNext: null }]);
  for (const n of [2, 3, 4]) expect(new Set([0, 1, 2].flatMap((d) => movesFor(d, n).map((m) => m.id))).size).toBe(6);
  expect(new Set(movesFor(6, 4)).size).toBe(4);
});
test('a video link is cleaned up, and nothing but the web gets in', () => {
  expect([webLink(' youtu.be/dQw4w9WgXcQ '), webLink('javascript:alert(1)'), webLink('lat pulldown'), webLink('')]).toEqual(['https://youtu.be/dQw4w9WgXcQ', null, null, null]);
  expect(['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4', 'https://m.youtube.com/shorts/dQw4w9WgXcQ', 'https://vimeo.com/1'].map(youtubeId)).toEqual(['dQw4w9WgXcQ', 'dQw4w9WgXcQ', 'dQw4w9WgXcQ', null]);
});
test('every exercise explains itself', () => {
  const all = [...SPLITS.flatMap((s) => s.exercises), ...MOBILITY].map((e) => e.id);
  expect(all.filter((id) => !HOW_TO[id] || !/^[\w-]{11}$/.test(VIDEOS[id]?.id ?? ''))).toEqual([]);
});

test('a session clock left on can be put right', () => {
  const at = (s: HorizonState, now: number, a: act.Action) => a(s, { today: '2026-12-14', now });
  const min = 60_000;
  let s = at(freshState('2026-12-14'), 0, act.toggleClock('upper'));
  s = at(s, 50 * min, act.editSet('upper', 'u1a', 0, { done: true }));
  expect(s.days['2026-12-14']?.lifts.upper?.lastSetMs).toBe(50 * min);
  s = at(s, 222 * min, act.fixClock('upper', 50));
  expect(s.days['2026-12-14']?.lifts.upper?.clock).toEqual({ bankedMs: 50 * min, startedAt: null });
});

test('strength ends with the run the plan has for that day', () => {
  const s = freshState('2026-12-14');
  expect(plannedOn(s, '2026-12-14')).toEqual({ zone: 'Z2', minutes: 25 });
  expect(plannedOn(s, '2026-12-17')?.zone).toBe('VO2');
  expect(plannedOn(s, '2026-12-19')).toBeNull();
});

test('today can be started over, and only today', () => {
  const s = act.addWater(500)(act.addWater(250)(freshState('2026-12-13'), { today: '2026-12-13', now: 0 }), { today: '2026-12-14', now: 0 });
  expect(Object.keys(act.clearToday(s, { today: '2026-12-14', now: 0 }).days)).toEqual(['2026-12-13']);
});
test('the day of the week picks the workout, and a pick by hand holds for the day', () => {
  const on = (s: HorizonState, date: string) => act.closeOldDays(s, { today: date, now: 0 });
  const week = Array.from({ length: 7 }, (_, i) => on(freshState('2026-12-01'), addDays('2026-12-14', i)).split);
  expect(week).toEqual(['upper', 'lower', 'upper', 'upper', 'lower', 'upper', 'upper']);
  const s = act.pickSplit('upper')(on(freshState('2026-12-01'), '2026-12-15'), { today: '2026-12-15', now: 0 });
  expect([on(s, '2026-12-15').split, on(s, '2026-12-18').split]).toEqual(['upper', 'lower']);
});
test('BMI has a point for every weigh-in', () => {
  const points = bmiTrend(trend([{ date: D0, kg: 68 }, { date: addDays(D0, 2), kg: 67 }]), 165);
  expect(points.map((p) => [p.date, Math.round(p.kg * 10) / 10])).toEqual([[D0, 25], [addDays(D0, 2), 24.6]]);
});
