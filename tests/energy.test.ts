import { expect, test } from 'vitest';
import { plannedDate, trend } from '@/domain/body';
import { addDays } from '@/domain/dates';
import { emptyDay } from '@/domain/day';
import { settledState as freshState } from './start';
import { journeyOf } from '@/domain/game/journey';
import { storyNews, storyView } from '@/domain/game/story';
import { noticeStory } from '@/domain/actions';
import { readSave } from '@/domain/save';
import type { CardioLog } from '@/domain/types';

const START = '2026-01-05';
const cardio = (minutes: number): CardioLog => ({ id: 'c', title: '', zone: 'Z2', activity: 'Bike', minutes, effort: 'Easy' });
test('an old switch that moved the calorie goal is gone from the save, and the goal stays', () => {
  const s = freshState(START);
  const moved = { ...s, edition: 5, targets: { ...s.targets, kcal: 1600, carbs: 120 } };
  const back = readSave({ ...moved, settings: { ...s.settings, kcalByTraining: true } }, START);
  expect(back?.targets).toMatchObject({ kcal: 1600, carbs: 120 });
  expect(back?.settings).not.toHaveProperty('kcalByTraining');
});
test('the chosen pace says when the goal comes, however far', () => {
  const at = trend([{ date: START, kg: 75 }]);
  expect(plannedDate(at, 65, 1, START)).toBe('2026-11-05');
  expect(plannedDate(at, 45, 1, START)).toBe('2028-07-06');
  expect([plannedDate(at, 80, 1, START), plannedDate([], 65, 1, START)]).toEqual([null, null]);
});
test('a good week lifts today, body and mind apart', () => {
  const s = freshState(START);
  const today = addDays(START, 7);
  const run = (vitality: boolean) => journeyOf({ ...s, days: {
    ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [addDays(START, i), { ...emptyDay(s.targets), steps: vitality ? 9000 : 2000 }])),
    [today]: { ...emptyDay(s.targets), cardio: [cardio(60)], waterMl: 3000 },
  } }, today).climb.deeds;
  const paid = (v: boolean, id: string) => run(v).find((d) => d.skill === id)?.paid ?? 0;
  expect(paid(true, 'vigor')).toBeGreaterThan(paid(false, 'vigor'));
  expect(paid(true, 'survival')).toBe(paid(false, 'survival'));
});
test('looking at Summit takes the flag down until another event opens', () => {
  const s = freshState(START);
  const view = storyView(s, { days: {} }, START);
  expect(storyNews(s, view)).toBe(true);
  const looked = noticeStory(view.waiting)(s, { today: START, now: 0 } as Parameters<ReturnType<typeof noticeStory>>[1]);
  expect(storyNews(looked, view)).toBe(false);
  expect(storyNews(looked, { ...view, waiting: view.waiting + 1 })).toBe(true);
});
