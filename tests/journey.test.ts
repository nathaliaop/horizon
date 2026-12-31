import { landmarkAbove, landmarkBelow } from '@/domain/game/landmarks';
import { describe, expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { addDays } from '@/domain/dates';
import { freshState } from '@/domain/defaults';
import { dayOf, setsToCount } from '@/domain/day';
import { deedsOf } from '@/domain/game/deeds';
import { nextStep } from '@/domain/game/guide';
import { heightOf, journeyOf, rewardBetween } from '@/domain/game/journey';
import { addPoints, dieOf, FRESH_SKILL } from '@/domain/game/skills';
import { REGIONS, targetOf } from '@/domain/game/trail';
import { sampleState } from '@/domain/sample';
import type { HorizonState } from '@/domain/types';

const D0 = '2026-12-14'; // a Monday
const run = (s: HorizonState, today: string, ...actions: act.Action[]) => actions.reduce((x, a) => a(x, { today, now: 0 }), s);
const liftAll = (s: HorizonState, today: string, n = 24) => {
  const x = act.openSession(s, 'upper', today);
  const ids = Object.entries(x.sets).flatMap(([e, sets]) => sets.map((_, i) => [e, i] as const)).slice(0, n);
  return run(s, today, ...ids.map(([e, i]) => act.editSet('upper', e, i, { done: true })));
};

describe('climbing', () => {
  test('a new traveller starts at sea level with one open region', () => {
    const j = journeyOf(freshState(D0), D0);
    expect(j.altitude).toBe(0);
    expect(j.regions.filter((r) => r.openedOn)).toHaveLength(1);
  });

  test('undoing a tap gives back exactly what it gave', () => {
    const s = sampleState(D0);
    for (const a of [act.toggleMed('creatine'), act.toggleCare('evening'), act.toggleCare('meditation')]) {
      const once = run(s, D0, a);
      expect(journeyOf(once, D0).altitude).toBeGreaterThan(journeyOf(s, D0).altitude);
      expect(journeyOf(run(once, D0, a), D0).altitude).toBe(journeyOf(s, D0).altitude);
    }
  });

  test('altitude is the sum of its days, and never falls overnight', () => {
    let s = sampleState(D0);
    let last = 0;
    for (let i = 0; i < 12; i++) {
      const today = addDays(D0, i);
      const j = journeyOf(s, today);
      expect(Object.values(j.days).reduce((t, d) => t + d.gain, 0)).toBe(j.skill);
      expect(j.altitude).toBeGreaterThanOrEqual(last);
      last = j.altitude;
      if (i % 3 === 0) s = run(s, today, act.addWater(1000), act.toggleCare('meditation'));
    }
  });

  test('empty days cost nothing', () => {
    const s = run(freshState(D0), D0, act.addWater(2750));
    const a = journeyOf(s, addDays(D0, 1));
    const b = journeyOf(s, addDays(D0, 60));
    expect(b.altitude).toBe(a.altitude);
    expect(b.regions[0]?.stops[0]?.done).toBe(1);
  });

  test('changing a goal does not rewrite the past', () => {
    let s = run(freshState(D0), D0, act.addWater(2750));
    const next = addDays(D0, 1);
    s = run(s, next, act.setTargets({ waterMl: 4000 }));
    expect(journeyOf(s, next).days[D0]?.facts.hydrated).toBe(true);
  });

  test('logging more never lowers the day', () => {
    const s = sampleState(D0);
    const base = journeyOf(s, D0).altitude;
    const more = [act.checkIn({ energy: 'Sleepy' }), act.checkIn({ mood: 'Low', stress: 'High' }), act.toggleNote('Sick'), act.addCan('18:00'),
      act.addFood('Dinner', [{ name: 'Cake', grams: 200, source: 'AI', kcal: 900, protein: 5, carbs: 120, fat: 40, sugar: 80 }])];
    for (const a of more) expect(journeyOf(run(s, D0, a), D0).altitude).toBeGreaterThanOrEqual(base);
  });
});

describe('trail', () => {
  test('three stamps open the next map, once this one had its month', () => {
    let s = freshState(D0);
    for (let i = 0; i < 31; i++) {
      const today = addDays(D0, i);
      s = liftAll(run(s, today, act.addWater(2750), act.toggleCare('meditation')), today);
    }
    const before = journeyOf(s, addDays(D0, 29));
    expect(before.regions[0]?.stamps).toBe(3);
    expect(before.regions[1]).toMatchObject({ openedOn: null, opensOn: addDays(D0, 30) });
    const j = journeyOf(s, addDays(D0, 30));
    expect(j.regions[1]?.openedOn).toBe(addDays(D0, 30));
    expect(j.regions[1]?.stops.every((x) => x.done === 0)).toBe(true);
    expect(j.moments.some((m) => m.kind === 'region')).toBe(true);
  });

  test('cardio after lifting counts as easy minutes', () => {
    const s = run(freshState(D0), D0, act.addMachineTime('upper', 'Stairs', 20), act.addMachineTime('upper', 'Bike', 10));
    expect(journeyOf(s, D0).regions[0]?.stops.find((x) => x.def.id === 'easy')?.done).toBe(30);
  });

  test('two thirds of a workout is a session', () => {
    expect(setsToCount('upper')).toBe(16);
    expect(journeyOf(liftAll(freshState(D0), D0, 15), D0).climb.facts.lifts).toBe(0);
    expect(journeyOf(liftAll(freshState(D0), D0, 16), D0).climb.facts.lifts).toBe(1);
  });

  test('a second year asks a little more, but never every day', () => {
    const [stop, , , minutes] = REGIONS[0].stops;
    expect([targetOf(stop!, 0), targetOf(stop!, 1), targetOf(minutes!, 1), targetOf({ ...stop!, target: 25 }, 3)]).toEqual([10, 11, 264, 26]);
  });
});

describe('skills', () => {
  test('five steps make a bigger die', () => {
    const p = addPoints(FRESH_SKILL, 800);
    expect([dieOf(FRESH_SKILL), dieOf(p)]).toEqual(['d4', 'd6']);
    expect(dieOf(addPoints(p, 1e6))).toBe('d12');
  });

  test('every loggable thing feeds a skill, and every skill is fed', () => {
    let s = sampleState(D0);
    s = run(s, D0, act.logCardio({ title: 'Hills', zone: 'VO2', activity: 'Bike', minutes: 26, effort: 'Hard', joints: 'Good' }), act.setMove('plank', [true, true]), act.addMachineTime('upper', 'Bike', 10));
    const fed = new Set(deedsOf(s, D0, true).map((d) => d.skill));
    expect(fed.size).toBe(8);
  });

  test('height comes from skill alone, and logging alone builds none', () => {
    const only = journeyOf(run(freshState(D0), D0, act.addWater(250), act.checkIn({ energy: 'Sleepy' }), act.logSteps(9000, D0)), D0);
    expect([only.skill, only.altitude]).toEqual([0, 0]);
    const calm = journeyOf(run(freshState(D0), D0, act.toggleCare('meditation')), D0);
    expect([calm.skill, calm.skills.perception.points, calm.altitude]).toEqual([60, 60, heightOf(60)]);
  });

  test('a finished map goal is a step in its skill, worth the same climb', () => {
    let s = freshState(D0);
    for (let i = 0; i < 10; i++) s = run(s, addDays(D0, i), act.addWater(3000));
    const day = journeyOf(s, addDays(D0, 9)).climb;
    expect(day.moments.map((m) => m.kind)).toContain('stamp');
    expect(day.gain).toBeGreaterThan(day.deeds.reduce((n, d) => n + d.paid, 0));
  });
});

test('the order of the day never changes what it climbs', () => {
  const walk = act.logCardio({ title: 'x', zone: 'Z2', activity: 'Walk / Jog', minutes: 40, effort: 'Easy', joints: 'Good' });
  const water = act.addWater(3000);
  const base = freshState(D0);
  expect(journeyOf(run(base, D0, walk, water), D0).altitude).toBe(journeyOf(run(base, D0, water, walk), D0).altitude);
});

describe('rewards', () => {
  test('overnight deeds are paid in the morning', () => {
    const s = sampleState(D0);
    const before = journeyOf(s, D0);
    const after = journeyOf(s, addDays(D0, 1));
    expect(before.climb.deeds.some((d) => d.overnight)).toBe(false);
    expect(after.days[D0]?.deeds.some((d) => d.overnight)).toBe(true);
    expect(rewardBetween(before, after).gain).toBeGreaterThan(0);
  });

  test('the guide points at something that can be done today', () => {
    const s = sampleState(D0);
    const tip = nextStep(journeyOf(s, D0));
    expect(tip?.progress).toBeLessThan(1);
    expect(tip?.title).toMatch(/to /);
  });

  test('moments have stable, unique ids', () => {
    const ids = journeyOf(sampleState(D0), addDays(D0, 3)).moments.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('today is always present, even with nothing logged', () => {
    const s = freshState(D0);
    expect(dayOf(s, D0).waterMl).toBe(0);
    expect(journeyOf(s, D0).climb.gain).toBe(0);
  });
});

test('a height sits between two real mountains', () => {
  expect(landmarkBelow(100)).toBeNull();
  expect([landmarkBelow(2484)?.name, landmarkAbove(2484)?.name]).toEqual(['Machu Picchu', 'Pico da Neblina']);
  expect(landmarkAbove(1e6)).toBeNull();
});
