import { describe, expect, test } from 'vitest';
import { addWater, logCardio, logPlanned, logSleep, logSteps, logWeight, toggleMedOn, removeCardio, startRun, toggleMed } from '@/domain/actions';
import { alarmsFor, waterPace } from '@/domain/alarms';
import { PLAN_SLOTS } from '@/domain/catalog/running';
import { settledState as freshState } from './start';
import { goalNight, medsDue } from '@/domain/day';
import { readSave } from '@/domain/save';
import { planWeek, slotFor, weekView } from '@/domain/run';
import type { CardioLog, HorizonState } from '@/domain/types';
import { PHONE_NEWS, phoneNews } from '@/domain/phone';
import { nightsOf, takeWatch, type WatchWorkout } from '@/domain/watch';

const TODAY = '2026-12-16';
const at = { today: TODAY, now: new Date(2026, 11, 16, 12).getTime() };
const ms = (day: number, clock: string) => { const [h = 0, m = 0] = clock.split(':').map(Number); return new Date(2026, 11, day, h, m).getTime(); };
const night = (id: string, from: [number, string], to: [number, string]) => ({ id, start: ms(...from), end: ms(...to) });
const workout = (id: string, clock: string, minutes: number, more: Partial<WatchWorkout> = {}): WatchWorkout => ({ id, start: ms(16, clock), end: ms(16, clock) + minutes * 60_000, kind: 'run', ...more });
const fresh = (): HorizonState => ({ ...freshState(TODAY), startedOn: '2026-12-10', profile: { ...freshState(TODAY).profile, age: 30 } });
const day = (s: HorizonState, date = TODAY) => s.days[date]!;
const typed: Omit<CardioLog, 'id'> = { title: 'Mine', zone: 'Z2', activity: 'Bike', minutes: 30, effort: 'Easy', joints: 'Good' };

describe('nights from the watch', () => {
  test('pieces of one night are joined, naps are left out, and it lands on the morning', () => {
    const got = nightsOf([night('b', [16, '03:10'], [16, '06:40']), night('a', [15, '23:05'], [16, '02:40']), night('nap', [16, '14:00'], [16, '14:40'])]);
    expect(Object.keys(got)).toEqual([TODAY]);
    const s = takeWatch({ sleeps: [night('a', [15, '23:05'], [16, '02:40']), night('b', [16, '03:10'], [16, '06:40'])], workouts: [] })(fresh(), at);
    expect(day(s).sleep).toEqual({ bed: '23:05', wake: '06:40', quality: 'Good', watch: true });
  });
  test('a night typed by hand is never touched, and a night from the watch can still grow', () => {
    const mine = logSleep({ bed: '22:00', wake: '05:00', quality: 'Great' })(fresh(), at);
    const sleeps = [night('a', [15, '23:05'], [16, '05:00'])];
    expect(day(takeWatch({ sleeps, workouts: [] })(mine, at)).sleep?.bed).toBe('22:00');
    const first = takeWatch({ sleeps, workouts: [] })(fresh(), at);
    expect(takeWatch({ sleeps, workouts: [] })(first, at)).toBe(first);
    expect(day(takeWatch({ sleeps: [night('a', [15, '23:05'], [16, '06:30'])], workouts: [] })(first, at)).sleep?.wake).toBe('06:30');
  });
  test('days before horizon began stay empty', () => {
    const s = fresh();
    expect(takeWatch({ sleeps: [night('old', [4, '23:00'], [5, '07:00'])], workouts: [] })(s, at)).toBe(s);
  });
});
describe('workouts from the watch', () => {
  const take = (s: HorizonState, ...workouts: WatchWorkout[]) => takeWatch({ sleeps: [], workouts })(s, at);
  test('a run fills the plan, with distance and heart rate, once', () => {
    const run = workout('r1', '07:00', 26, { km: 3.14, bpm: 131.6 });
    const s = take(fresh(), run);
    expect(day(s).cardio).toHaveLength(1);
    expect(day(s).cardio[0]).toMatchObject({ title: 'Walk / Jog, Day 1', minutes: 26, km: 3.1, bpm: 132, zone: 'Z2', effort: 'Easy', watch: 'r1', plan: { slot: 'day1', week: 1 } });
    expect(take(s, run)).toBe(s);
    const gone = removeCardio(TODAY, day(s).cardio[0]!.id)(s, at);
    expect(day(take(gone, run)).cardio).toHaveLength(0);
  });
  test('walks stay out of the plan, short and unknown workouts stay out of the diary', () => {
    const s = take(fresh(), workout('w', '07:00', 40, { kind: 'walk' }), workout('x', '09:00', 6), workout('y', '10:00', 50, { kind: 'other' }));
    expect(day(s).cardio.map((c) => [c.title, c.plan])).toEqual([['Walk', undefined]]);
  });
  test('a high heart rate makes it a hard session', () => expect(day(take(fresh(), workout('h', '07:00', 30, { bpm: 165 }))).cardio[0]).toMatchObject({ zone: 'VO2', effort: 'Hard' }));
  test('the same workout typed and recorded is one entry, whichever comes first', () => {
    const watch = workout('b', '18:00', 32, { kind: 'bike', bpm: 120, km: 12 });
    const after = take(logCardio(typed)(fresh(), at), watch);
    const before = logCardio(typed)(take(fresh(), watch), at);
    for (const s of [after, before]) {
      expect(day(s).cardio).toHaveLength(1);
      expect(day(s).cardio[0]).toMatchObject({ title: 'Mine', minutes: 30, bpm: 120, km: 12, watch: 'b' });
      expect(take(s, watch)).toBe(s);
    }
    expect(day(logCardio(typed)(before, at)).cardio).toHaveLength(2);
  });
  test('cardio timed after lifting is not counted twice', () => {
    const s = fresh();
    const lifted: HorizonState = { ...s, days: { [TODAY]: { ...takeWatch({ sleeps: [night('a', [15, '23:00'], [16, '06:00'])], workouts: [] })(s, at).days[TODAY]!, lifts: { 'upper': { sets: {}, stretch: false, clock: { bankedMs: 0, startedAt: null }, cardio: { 'elliptical-steady': { bankedMs: 20 * 60_000, startedAt: null } } } } } } };
    expect(day(take(lifted, workout('e', '19:00', 21, { kind: 'elliptical' }))).cardio).toHaveLength(0);
  });
});
test('steps from the watch keep growing until she types her own', () => {
  const take = (s: HorizonState, count: number, date = TODAY) => takeWatch({ sleeps: [], workouts: [], steps: [{ date, count }] })(s, at);
  const first = take(fresh(), 3200);
  expect(day(first).steps).toBe(3200);
  expect(take(first, 3200)).toBe(first);
  expect(day(take(first, 8100)).steps).toBe(8100);
  const mine = logSteps(9000, TODAY)(first, at);
  expect(day(take(mine, 8100)).steps).toBe(9000);
  expect(take(fresh(), 5000, '2026-12-01').days['2026-12-01']).toBeUndefined();
  expect(readSave(JSON.parse(JSON.stringify(first)), TODAY)?.days[TODAY]?.watchSteps).toBe(3200);
});
test('the scale brings the first weight of the day, and a typed one wins', () => {
  const take = (s: HorizonState, ...weights: { at: number; kg: number }[]) => takeWatch({ sleeps: [], workouts: [], weights })(s, at);
  const morning = { at: ms(16, '06:30'), kg: 66.42 };
  const start = { ...fresh(), profile: { ...fresh().profile, startKg: 0 } };
  const s = take(start, { at: ms(16, '11:00'), kg: 67.3 }, morning);
  expect(day(s)).toMatchObject({ weightKg: 66.4, watchKg: 66.4 });
  expect(s.profile.startKg).toBe(66.4);
  // 30 ml a kilo, as with a typed one.
  expect(s.targets.waterMl).toBe(2000);
  expect(take(s, morning)).toBe(s);
  expect(day(take(s, { ...morning, kg: 66.1 })).weightKg).toBe(66.1);
  const mine = logWeight(65.9)(s, at);
  expect(day(take(mine, { ...morning, kg: 66.1 })).weightKg).toBe(65.9);
  expect(day(take(logWeight(65.9)(fresh(), at), morning)).watchKg).toBeUndefined();
  expect(take(fresh(), { at: ms(5, '07:00'), kg: 66 }, { at: ms(16, '07:00'), kg: 6 }).days).toEqual(fresh().days);
  expect(readSave(JSON.parse(JSON.stringify(s)), TODAY)?.days[TODAY]?.watchKg).toBe(66.4);
});
test('only a phone known to have an older app hears of a newer one', () => {
  expect(phoneNews(null)).toEqual([]);
  expect(phoneNews(0)).toHaveLength(PHONE_NEWS.length);
  expect(phoneNews(Math.max(...PHONE_NEWS.map((x) => x.n)))).toEqual([]);
});
test('a planned session goes in with one tap', () => {
  const s = startRun('day1')(fresh(), at);
  const saved = logPlanned(PLAN_SLOTS[0]!, planWeek(1), 22)(s, at);
  expect(day(saved).cardio[0]).toMatchObject({ minutes: 22, plan: { slot: 'day1', week: 1 } });
  expect(day(logPlanned(PLAN_SLOTS[2]!, planWeek(1), 26)(s, at)).cardio[0]).toMatchObject({ zone: 'VO2', effort: 'Hard', minutes: 26 });
  // Stopped early: the minutes count, the run is still to do.
  const short = logPlanned(PLAN_SLOTS[0]!, planWeek(1), 12)(s, at);
  expect(day(short).cardio[0]).toMatchObject({ minutes: 12 });
  expect(weekView(short, TODAY, 0)).toMatchObject({ next: { id: 'day1' }, easyMin: 12 });
  expect(slotFor(s, TODAY, 'Z2', 12)).toBeUndefined();
  expect(slotFor(saved, TODAY, 'Z2', 25)?.id).toBe('day2');
  expect(slotFor(s, TODAY, 'VO2', 26)?.zone).toBe('VO2');
});
test('a med switched off leaves the day and rings no more', () => {
  const s = { ...freshState('2026-12-16'), settings: { ...freshState('2026-12-16').settings, reminders: true, hydrationNudge: false } };
  const now = new Date(2026, 11, 16, 1).getTime();
  const quiet = toggleMedOn('omega')(s, { today: '2026-12-16', now });
  expect(alarmsFor(s, '2026-12-16', now).some((a) => a.med === 'omega')).toBe(true);
  expect(alarmsFor(quiet, '2026-12-16', now).some((a) => a.med === 'omega')).toBe(false);
  expect(medsDue(quiet, '2026-12-16').some((m) => m.id === 'omega')).toBe(false);
  expect(quiet.meds.some((m) => m.id === 'omega')).toBe(true);
});
test('alarms cover a month ahead, without what is already done', () => {
  const base = fresh();
  const med = { ...base.meds[0]!, id: 'm', time: '20:00', remind: true };
  const s: HorizonState = { ...base, meds: [med, { ...med, id: 'quiet', remind: false }], settings: { ...base.settings, reminders: true, hydrationNudge: true } };
  const all = alarmsFor(s, TODAY, at.now);
  expect(all).toHaveLength(all.filter((a) => a.title === all[0]!.title).length + 30);
  // Water is asked for through the day, every two hours, each time a little more.
  expect(waterPace(2750)).toEqual([{ at: '10:00', ml: 500 }, { at: '12:00', ml: 1000 }, { at: '14:00', ml: 1500 }, { at: '16:00', ml: 2000 }, { at: '18:00', ml: 2250 }, { at: '20:00', ml: 2750 }]);
  const ahead = addWater(2000)(s, at);
  expect(all.length - alarmsFor(ahead, TODAY, at.now).length).toBeGreaterThan(0);
  expect(alarmsFor(toggleMed('m')(s, at), TODAY, at.now)).toHaveLength(all.length - 1);
  expect(alarmsFor({ ...s, settings: { ...s.settings, reminders: false, hydrationNudge: false } }, TODAY, at.now)).toEqual([]);
});
test('the sleep goal is midnight to eight, and an old default moves there once', () => {
  expect(goalNight(480)).toEqual({ bed: '00:00', wake: '08:00' });
  expect([goalNight(420).bed, goalNight(540).bed]).toEqual(['00:00', '23:00']);
  expect(goalNight(540).bed).toBe('23:00');
  const old = (sleepMin: number, edition?: number) => { const s = JSON.parse(JSON.stringify(fresh())); s.targets.sleepMin = sleepMin; s.edition = edition; return JSON.parse(JSON.stringify(s)); };
  expect(readSave(old(450), TODAY)?.targets.sleepMin).toBe(420);
  expect([readSave(old(480, 8), TODAY), readSave(old(480, 9), TODAY), readSave(old(510, 8), TODAY)].map((s) => s?.targets.sleepMin)).toEqual([420, 480, 510]);
  expect(readSave(old(450, 2), TODAY)?.targets.sleepMin).toBe(450);
  expect(readSave(old(420), TODAY)?.targets.sleepMin).toBe(420);
});
