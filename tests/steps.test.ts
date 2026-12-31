import { describe, expect, it } from 'vitest';
import { logSteps, setMove, setTargets } from '../src/domain/actions';
import { factsOf, outliveMoves, stepsWeek, stretchMoves } from '../src/domain/day';
import { freshState } from '../src/domain/defaults';
import { addDays } from '../src/domain/dates';
import type { HorizonState } from '../src/domain/types';
import { deedsOf } from '../src/domain/game/deeds';
import { readSave } from '../src/domain/save';
import { raiseSteps } from '../src/domain/steps';

const day = '2026-05-14';
const at = { today: day, now: 0 };
it('steps average the days of the week that have them, and can be taken back', () => {
  let s = logSteps(9000, day)(freshState(day), at);
  s = logSteps(6000, '2026-05-10')(s, at);
  s = logSteps(20000, '2026-05-07')(s, at);
  expect(stepsWeek(s, day)).toEqual({ average: 7500, days: 2 });
  expect(deedsOf(s, day, false)).toEqual([]);
  s = logSteps(null, day)(s, at);
  expect(stepsWeek(s, day)).toEqual({ average: 6000, days: 1 });
});
it('a save from before steps gets the usual goal', () => {
  const old = JSON.parse(JSON.stringify(freshState(day)));
  delete old.targets.steps;
  const read = readSave(old, day);
  expect(read?.targets.steps).toBe(3000);
});
it('stretches never count as an Outlive session', () => {
  const s = ['chest', 'lat', 'flexor', 'ham'].reduce((x, id) => setMove(id, [true, true])(x, at), freshState(day));
  const d = s.days[day]!;
  expect([outliveMoves(d), stretchMoves(d), factsOf(d, false).mobility]).toEqual([0, 4, false]);
  expect(deedsOf(s, day, false).map((x) => x.id)).toEqual(['stretches']);
});
describe('the step goal climbs by itself', () => {
  // Monday, 4 May 2026.
  const week = (s: HorizonState, monday: string, steps: number, days = 7) => Array.from({ length: days }, (_, i) => addDays(monday, i)).reduce((x, d) => logSteps(steps, d)(x, at), s);
  const start = freshState('2026-05-04');
  it('after two weeks at the goal, not one, and one step at a time', () => {
    const one = week(start, '2026-05-04', 3200);
    expect(raiseSteps(one, '2026-05-11').targets.steps).toBe(3000);
    const two = week(one, '2026-05-11', 9000);
    expect(raiseSteps(two, '2026-05-17').targets.steps).toBe(3000);
    const up = raiseSteps(two, '2026-05-18');
    expect([up.targets.steps, up.stepsSince]).toEqual([4000, '2026-05-18']);
    expect(raiseSteps(up, '2026-05-18')).toBe(up);
  });
  it('a bad or thin week only delays it', () => {
    let s = week(week(start, '2026-05-04', 3200), '2026-05-11', 1000);
    s = week(s, '2026-05-18', 9000, 3);
    expect(raiseSteps(s, '2026-05-25').targets.steps).toBe(3000);
    expect(raiseSteps(week(s, '2026-05-25', 3100), '2026-06-01').targets.steps).toBe(4000);
  });
  it('stops at 8,000, when turned off, and counts again from a goal picked by hand', () => {
    const good = week(week(start, '2026-05-04', 9500), '2026-05-11', 9500);
    const with_ = (steps: number) => ({ ...good, targets: { ...good.targets, steps } });
    expect(raiseSteps(with_(7500), '2026-05-18').targets.steps).toBe(8000);
    expect(raiseSteps(with_(9000), '2026-05-18').targets.steps).toBe(9000);
    expect(raiseSteps({ ...good, settings: { ...good.settings, stepsRise: false } }, '2026-05-18').targets.steps).toBe(3000);
    expect(raiseSteps(setTargets({ steps: 5000 })(good, { today: '2026-05-18', now: 0 }), '2026-05-18').targets.steps).toBe(5000);
  });
  it('an old 8,000 goes to the start, another number stays', () => {
    const old = (steps: number) => readSave(JSON.parse(JSON.stringify({ ...start, edition: 7, targets: { ...start.targets, steps } })), '2026-05-04')?.targets.steps;
    expect([old(8000), old(6500)]).toEqual([3000, 6500]);
  });
});
