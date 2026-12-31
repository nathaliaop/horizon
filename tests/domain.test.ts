import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { ageOn, shiftOf, fatFromFolds, goalProgress, trend, readKg } from '@/domain/body';
import { addDays, clockFrom, duration, weekStart } from '@/domain/dates';
import { freshState } from '@/domain/defaults';
import { dayOf, sleepMinutes } from '@/domain/day';
import { patternsOf } from '@/domain/patterns';
import { estimateFromText, searchFoods } from '@/domain/nutrition';
import { rollPlan, weekView } from '@/domain/run';
import { sampleState } from '@/domain/sample';
import { readSave } from '@/domain/save';
import { elapsedMs, newStopwatch, pause, start } from '@/domain/stopwatches';

const D0 = '2026-12-14';
const at = (today: string, now = 0) => ({ today, now });
const plan = (slot: string, week = 1) => act.logCardio({ title: slot, zone: 'Z2', activity: 'Walk / Jog', minutes: 25, effort: 'Easy', joints: 'Good', plan: { slot, week } });

test('dates', () => {
  expect(weekStart('2026-12-20')).toBe(D0);
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(clockFrom(-5)).toBe('23:55');
  expect(duration(458)).toBe('7h 38m');
  expect(sleepMinutes({ bed: '23:14', wake: '06:52', quality: 'Good' })).toBe(458);
});

describe('food', () => {
  test('search works in both languages, without accents', () => {
    expect(searchFoods('salmao')[0]?.name).toBe('Grilled salmon');
    expect(searchFoods('pao frances')[0]?.name).toBe('French bread roll');
    expect(searchFoods('zzz')).toHaveLength(0);
  });
  test('an offline estimate reads portions from the text', () => {
    const got = estimateFromText('200 g arroz branco, feijão preto e 1 banana');
    expect(got.map((g) => g.name)).toEqual(['White rice, cooked', 'Black beans, cooked', 'Banana prata']);
    expect(got[0]).toMatchObject({ grams: 200, kcal: 256 });
  });
});

describe('running plan', () => {
  test('two walk/jogs move the plan on', () => {
    let s = freshState(D0);
    s = plan('day1')(s, at(D0));
    s = plan('day2')(s, at(addDays(D0, 2)));
    expect(rollPlan(s, addDays(D0, 7)).week).toBe(2);
    expect(rollPlan(act.toggleRepeatWeek(s, at(D0)), addDays(D0, 7)).week).toBe(1);
  });
  test('a missed week waits', () => expect(rollPlan(freshState(D0), addDays(D0, 21)).week).toBe(1));
  test('up next is the first open slot', () => expect(weekView(plan('day1')(freshState(D0), at(D0)), D0, 0).next?.id).toBe('day2'));
});

describe('body', () => {
  test('a heavier week never takes progress away', () => {
    const p = trend([{ date: D0, kg: 70 }, { date: addDays(D0, 10), kg: 66 }]);
    const q = trend([{ date: D0, kg: 70 }, { date: addDays(D0, 10), kg: 66 }, { date: addDays(D0, 20), kg: 69 }]);
    expect(goalProgress(q, 70, 63)).toBe(goalProgress(p, 70, 63));
  });
  test('skinfolds need all seven sites and an age', () => {
    expect(fatFromFolds([22, 18, 12, 15, 20, 26, 28], 30)).toBeCloseTo(26.9, 0);
    expect(fatFromFolds([22, 18, 12, 15, 20, 26, 0], 30)).toBeNull();
  });
  test('the age turns on the birthday, and a typed age still counts without one', () => {
    expect([ageOn({ birth: '1996-05-10' }, '2026-05-09'), ageOn({ birth: '1996-05-10' }, '2026-05-10'), ageOn({ age: 30 }, '2026-05-10'), ageOn({}, '2026-05-10')]).toEqual([29, 30, 30, undefined]);
  });
  test('two assessments are told apart only past half a kilo', () => {
    const was = { date: '2026-08-03', fatKg: 20, leanKg: 48, muscleKg: 27 };
    expect(shiftOf({ date: '2026-11-09', fatKg: 17, leanKg: 47, muscleKg: 26.7 }, was)).toEqual({ since: '2026-08-03', fat: -3, other: 0, part: 'muscle', fatShare: 75 });
    expect(shiftOf({ date: '2026-11-09', fatKg: 22.1, leanKg: 47.2 }, was)).toEqual({ since: '2026-08-03', fat: 2.1, other: -0.8, part: 'lean', fatShare: null });
  });
  test('a typed weight is read the way she means it', () => {
    expect(['67,9', '67.9', '679', '68', '', '5', '9999', '.'].map(readKg)).toEqual([67.9, 67.9, 67.9, 68, null, null, null, null]);
  });
  test('the first weigh-in becomes the starting point', () => expect(act.logWeight(68)(freshState(D0), at(D0)).profile.startKg).toBe(68));
});

describe('workouts', () => {
  test('weights carry over to the next session', () => {
    let s = act.editSet('upper', 'u1a', 0, { kg: 14, done: true })(freshState(D0), at(D0));
    expect(act.openSession(s, 'upper', addDays(D0, 4)).sets.u1a?.[0]).toEqual({ kg: 14, reps: 12, done: false });
    s = act.closeOldDays(s, at(addDays(D0, 1), 1e13));
    expect(s.split).toBe('lower');
    expect(dayOf(s, D0).lifts['upper']?.clock.bankedMs).toBe(3 * 3_600_000);
  });
  test('stopwatch', () => expect(elapsedMs(pause(start(newStopwatch(), 1000), 4000), 9999)).toBe(3000));
});

describe('save file', () => {
  test('survives a round trip', () => {
    const s = sampleState(D0);
    expect(readSave(JSON.parse(JSON.stringify(s)), D0)).toEqual(s);
  });
  test('refuses anything else', () => {
    for (const bad of [null, 3, [], {}, { version: 2 }, { version: 1, days: [] }]) expect(readSave(bad, D0)).toBeNull();
  });
});

test('patterns need enough days on both sides', () => {
  expect(patternsOf(freshState(D0), D0)).toEqual([]);
  expect(patternsOf(sampleState(D0), D0)[0]?.id).toBe('caffeine');
  // Six nights of six hours after a late can, six of eight after none: two hours is clear.
  const base = freshState(D0);
  const day = (i: number, late: boolean, wake: string) => ({ ...dayOf(base, addDays(D0, i)), cans: late ? ['20:00'] : [], sleep: { bed: '23:00', wake, quality: 'Good' as const } });
  const days = (short: string) => Object.fromEntries(Array.from({ length: 13 }, (_, i) => [addDays(D0, i - 13), day(i - 13, i % 2 === 0, i % 2 === 1 ? short : '07:00')]));
  expect(patternsOf({ ...base, days: days('05:00') }, D0)).toEqual([{ id: 'caffeine', gap: -120, mine: expect.any(Number), rest: expect.any(Number), days: 6, others: 6 }]);
  expect(patternsOf({ ...base, days: days('06:55') }, D0)).toEqual([]);
});
