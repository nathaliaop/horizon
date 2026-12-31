import { expect, test } from 'vitest';
import { addWater } from '@/domain/actions';
import { aheadOf, takeSaid, type Said } from '@/domain/ahead';
import { addDays } from '@/domain/dates';
import { settledState as freshState } from './start';
import { weekView } from '@/domain/run';
import { elapsedMs } from '@/domain/stopwatches';

const TODAY = '2026-12-16';
const at = { today: TODAY, now: new Date(2026, 11, 16, 12).getTime() };

test('the watch gets the coming month, with today as it stands', () => {
  const s = addWater(500)(freshState(TODAY), at);
  const { days } = aheadOf(s, TODAY, at.now);
  expect(Object.keys(days)).toEqual(Array.from({ length: 30 }, (_, i) => addDays(TODAY, i)));
  expect(days[TODAY]).toMatchObject({ water: 500, goal: s.targets.waterMl, cans: 0, canMg: 80 });
  expect(days[addDays(TODAY, 1)]).toMatchObject({ water: 0 });
  expect(Object.values(days).every((d) => d.rest >= 30)).toBe(true);
});
test('a tap on the watch is written down once, on its own day, and never over the limit', () => {
  const s = { ...freshState(TODAY), startedOn: addDays(TODAY, -3) };
  const med = s.meds[0]!.id;
  const said: Said[] = [
    { id: '1', date: TODAY, what: 'water', ml: 250 }, { id: '2', date: addDays(TODAY, -1), what: 'water', ml: 750 }, { id: '3', date: TODAY, what: 'med', med, on: true },
    { id: '4', date: TODAY, what: 'med', med: 'gone', on: true }, { id: '5', date: addDays(TODAY, 1), what: 'water', ml: 250 }, { id: '6', date: addDays(TODAY, -9), what: 'water', ml: 250 },
    ...Array.from({ length: 9 }, (_, i): Said => ({ id: `c${i}`, date: TODAY, what: 'can', clock: '09:00' })),
  ];
  const once = takeSaid(said)(s, at);
  expect(once.days[TODAY]).toMatchObject({ waterMl: 250, meds: [med] });
  expect(once.days[TODAY]!.cans).toHaveLength(5);
  expect(once.days[addDays(TODAY, -1)]!.waterMl).toBe(750);
  expect(Object.keys(once.days)).toHaveLength(2);
  expect(takeSaid(said)(once, at)).toBe(once);
  expect(takeSaid([{ id: '7', date: TODAY, what: 'water', ml: -500 }])(once, at).days[TODAY]!.waterMl).toBe(0);
});
test('the watch gets the sets in the order they are done, and what is ticked there lands in the session with its own time', () => {
  const s = freshState(TODAY);
  const monday = '2026-12-21';
  const { days } = aheadOf(s, monday, at.now);
  const day = days[monday]!;
  expect(day.split).toBe('upper');
  expect(day.sets!.slice(0, 4).map((q) => [q.ex, q.n])).toEqual([['u1a', 0], ['u1b', 0], ['u1a', 1], ['u1b', 1]]);
  expect(days['2026-12-23']!.sets).toBeUndefined();
  const start = new Date(2026, 11, 21, 18).getTime();
  const said = day.sets!.map((q, i): Said => ({ id: `set-${i}`, date: monday, at: start + i * 60_000, what: 'set', split: 'upper', ex: q.ex, n: q.n, kg: q.kg + 2.5, reps: 10, on: true })).reverse();
  const after = takeSaid([...said, { id: 'odd', date: monday, what: 'set', split: 'upper', ex: 'gone', n: 0, kg: 1, reps: 1, on: true }])(s, { today: monday, now: start + 9 * 3_600_000 });
  const session = after.days[monday]!.lifts.upper!;
  expect(session.sets.u1a!.every((q) => q.done && q.kg === 7.5 && q.reps === 10)).toBe(true);
  expect(session.clock.startedAt).toBeNull();
  expect(elapsedMs(session.clock, 0)).toBe((said.length - 1) * 60_000);
  expect(Object.keys(session.sets)).not.toContain('gone');
  // Next time it starts from these weights.
  expect(aheadOf(after, '2026-12-22', at.now).days['2026-12-24']!.sets![0]).toMatchObject({ kg: 7.5, reps: 10, done: false });
});
test('a session follotue on the watch ticks the plan off once, and a late one still moves the plan on', () => {
  const s = freshState('2026-12-14');
  const tue = '2026-12-15';
  const { cardio } = aheadOf(s, tue, at.now).days[tue]!;
  expect(cardio).toMatchObject({ slot: 'day2', week: 1, done: false });
  expect(cardio!.parts[1]).toMatchObject({ fast: true, n: 1, of: 6, sec: 30 });
  // Wednesday is for rest. A missed one comes back on the weekend, on the day itself.
  expect(aheadOf(s, '2026-12-16', at.now).days['2026-12-16']!.cardio).toBeUndefined();
  expect(aheadOf(s, tue, at.now).days['2026-12-19']!.cardio).toBeUndefined();
  expect(aheadOf(s, '2026-12-19', at.now).days['2026-12-19']!.cardio!.slot).toBe('day1');
  expect(aheadOf(s, tue, at.now).days['2026-12-18']!.cardio!.slot).toBe('day3');
  expect(aheadOf(s, tue, at.now).days['2026-12-21']!.cardio!.week).toBe(2);
  const run = (id: string, date: string, slot: string): Said => ({ id, date, at: at.now, what: 'cardio', slot, week: 1, secs: cardio!.parts.map((p) => p.sec) });
  const one = takeSaid([run('r1', tue, 'day2'), run('r2', tue, 'day2')])(s, at);
  expect(one.days[tue]!.cardio).toHaveLength(1);
  expect(one.days[tue]!.cardio[0]).toMatchObject({ minutes: 25, zone: 'Z2', plan: { slot: 'day2', week: 1 } });
  expect(one.days[tue]!.cardio[0]!.km).toBeGreaterThan(1.5);
  expect(weekView(one, tue, 0).slots.find((x) => x.slot.id === 'day2')!.log).not.toBeNull();
  expect(aheadOf(one, tue, at.now).days[tue]!.cardio!.done).toBe(true);
  const nextWeek = { ...one, run: { ...one.run, monday: '2026-12-21' } };
  expect(takeSaid([run('r3', '2026-12-20', 'day3')])(nextWeek, { today: '2026-12-21', now: at.now + 5 * 86_400_000 }).run.week).toBe(2);
  // A few seconds are no session, and half of one is only minutes.
  expect(takeSaid([{ ...run('r4', tue, 'day2'), secs: [20] } as Said])(s, at).days[tue]?.cardio ?? []).toEqual([]);
  expect(takeSaid([{ ...run('r5', tue, 'day2'), secs: [300, 30, 120] } as Said])(s, at).days[tue]!.cardio[0]).not.toHaveProperty('plan');
});
test('a month ahead stays small enough to send', () => {
  const sent = JSON.stringify(aheadOf(freshState(TODAY), TODAY, at.now));
  console.log('ahead bytes', sent.length);
  expect(sent.length).toBeLessThan(200_000);
});
