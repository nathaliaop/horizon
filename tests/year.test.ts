import { expect, test } from 'vitest';
import * as act from '@/domain/actions';
import { addDays } from '@/domain/dates';
import { MOBILITY, STRETCHES } from '@/domain/catalog/workouts';
import { emptyDay } from '@/domain/day';
import { settledState as freshState } from './start';
import { journeyOf } from '@/domain/game/journey';
import { landmarkAbove } from '@/domain/game/landmarks';
import { REGIONS } from '@/domain/game/trail';
import { EVENTS, storyView } from '@/domain/game/story';
import type { DayLog, HorizonState, LiftSession } from '@/domain/types';

const D0 = '2027-01-04';
/** Someone who mostly follows the plan: some days slip, as they do. */
const year = (days: number): HorizonState => {
  let s = freshState(D0);
  const lifted = act.openSession(s, 'upper', D0);
  const done: LiftSession = { ...lifted, sets: Object.fromEntries(Object.entries(lifted.sets).map(([k, sets]) => [k, sets.map((x) => ({ ...x, done: true }))])) };
  const log: Record<string, DayLog> = {};
  for (let i = 0; i < days; i++) {
    const date = addDays(D0, i);
    const off = (n: number, of: number) => (i * 7) % of < n;
    const lift = [0, 1, 3, 4].includes(i % 7) && !off(1, 9);
    log[date] = {
      ...emptyDay(s.targets), waterMl: off(2, 9) ? 1500 : 2750, steps: off(3, 8) ? 5000 : 8600, care: off(2, 10) ? ['evening'] : ['morning', 'evening', ...(i % 2 ? ['meditation' as const] : [])],
      meds: ['vitd', 'omega'], sleep: { bed: '23:00', wake: off(3, 8) ? '05:50' : '07:00', quality: 'Good' }, cans: off(1, 5) ? ['17:00'] : ['10:00'],
      mobility: [...(off(2, 9) ? [] : MOBILITY.slice(0, 2)), ...(lift ? STRETCHES.slice(0, 5) : [])].map((m) => m.id), lifts: lift ? { upper: done } : {},
      cardio: [0, 2, 6].includes(i % 7) ? [{ id: `c${i}`, title: '', effort: 'Okay', zone: 'Z2', activity: 'Jog', minutes: 40 } as unknown as DayLog['cardio'][number]] : i % 7 === 3 ? [{ id: `c${i}`, title: '', effort: 'Okay', zone: 'VO2', activity: 'Stairs', minutes: 25 } as unknown as DayLog['cardio'][number]] : [],
      meals: { Lunch: [{ name: 'Lunch', grams: 400, source: 'Search', kcal: 1300, protein: off(2, 7) ? 60 : 200, carbs: 100, fat: 40, sugar: off(3, 10) ? 80 : 10 }], Dinner: [{ name: 'Dinner', grams: 1, source: 'Search', kcal: 300, protein: 10, carbs: 1, fat: 1, sugar: 1 }] },
      ...(i % 7 === 0 ? { weightKg: 70 } : {}),
    } as unknown as DayLog;
  }
  s = { ...s, days: log };
  return s;
};

test('a year has a new map every month, a new event every week and something above to pass', () => {
  const s = year(365);
  const end = addDays(D0, 364);
  const started = performance.now();
  const j = journeyOf(s, end);
  const took = performance.now() - started;
  const again = performance.now(); for (let i = 0; i < 10; i++) journeyOf(s, end); const warm = (performance.now() - again) / 10;
  const maps = j.regions.filter((r) => r.openedOn);
  if (process.env.SEE) console.log(took, warm, j.altitude, JSON.stringify(s).length, maps.map((r) => `${r.def.name} ${r.openedOn} ${r.stops.map((x) => `${x.def.id} ${x.done}/${x.target}${x.stampedOn ? '*' : ''}`).join(', ')}`).join('\n'), JSON.stringify(j.skills), j.moments.filter((m) => m.kind === 'die').map((m) => m.date + m.id).join(' '));
  expect(maps.map((r) => r.def.id)).toEqual([...REGIONS.map((r) => r.id), 'patagonia']);
  const top = j.moments.filter((m) => m.id.startsWith('die-') && m.id.endsWith('-4')).map((m) => m.date);
  expect(top.length).toBeGreaterThanOrEqual(4);
  expect(top[0]! > addDays(D0, 180)).toBe(true);
  expect(landmarkAbove(j.altitude)).not.toBeNull();
  expect(JSON.stringify(s).length).toBeLessThan(2_500_000);
  // Every seventh day the next one is ready, so 52 of them reach the last week.
  let told = s;
  for (let w = 0; w < EVENTS.length; w++) {
    const today = addDays(D0, w * 7);
    const { ready, waiting } = storyView(told, j, today);
    expect([ready?.id, waiting]).toEqual([EVENTS[w]!.id, 1]);
    told = act.chooseInStory(ready!.id, ready!.choices[0]!.id, [0.5, 0.5])(told, { today, now: 0 });
  }
  // Even winning every one of them leaves something above to pass.
  expect(landmarkAbove(journeyOf(told, end).altitude)).not.toBeNull();
  if (process.env.SEE) console.log('with events', journeyOf(told, end).altitude);
});
