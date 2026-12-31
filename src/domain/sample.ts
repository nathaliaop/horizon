import { FOODS, SAVED_MEALS } from './catalog/foods';
import { EVERY_DAY } from './catalog/meds';
import { LIFT_DAYS, MOBILITY, movesFor, STRETCHES, splitFor, SPLITS } from './catalog/workouts';
import { addDays, weekday, weekStart, type DateKey } from './dates';
import { freshState } from './defaults';
import { emptyDay } from './day';
import { portionOf } from './nutrition';
import { newStopwatch } from './stopwatches';
import { FOLDS } from './body';
import type { CardioLog, DayLog, FoodEntry, HorizonState, LiftSession, Med, Readings, SplitId } from './types';

const MEDS: Med[] = [
  { id: 'vitd', name: 'Vitamin D', days: EVERY_DAY, time: '08:00', elixir: 'Bottled Sunrise', skill: 'vigor', remind: true },
  { id: 'omega', name: 'Omega-3', days: EVERY_DAY, time: '13:00', elixir: 'Brain Fog Repellent', skill: 'perception', remind: true },
  { id: 'magnesium', name: 'Magnesium', days: [1, 3, 5], time: '13:30', elixir: 'Moonstone Drops', skill: 'perception', remind: true },
  { id: 'creatine', name: 'Creatine · 5 g', days: EVERY_DAY, time: '18:00', elixir: 'Pocket Boulders', skill: 'resilience', remind: true },
  { id: 'multi', name: 'Multivitamin', days: LIFT_DAYS, time: '19:30', elixir: 'Shieldmaker’s Dust', skill: 'survival', remind: false },
];

let serial = 0;
const food = (name: string, grams: number): FoodEntry => {
  const f = FOODS.find((x) => x.name === name) ?? FOODS[0];
  return { id: `s${serial++}`, name: f.name, grams, source: f.source, ...portionOf(f.per100, grams) };
};
const saved = (i: number): FoodEntry => {
  const m = SAVED_MEALS[i] ?? SAVED_MEALS[0]!;
  return { id: `s${serial++}`, name: m.name, grams: m.grams, source: 'Saved', kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat, sugar: m.sugar };
};
const folds = (...mm: number[]): Readings => Object.fromEntries(FOLDS.map((f, i) => [f, mm[i]]));
const scale = (water: number, visceral: number, bone: number, protein: number, burn: number, age: number): Readings =>
  ({ 'Body water': water, 'Visceral fat': visceral, 'Bone mass': bone, 'Body protein': protein, 'Resting burn': burn, 'Metabolic age': age });
const session = (id: SplitId, done: number, minutes: number, stretch: boolean): LiftSession => {
  let left = done;
  const split = SPLITS.find((x) => x.id === id) ?? SPLITS[0];
  return {
    sets: Object.fromEntries(split.exercises.map((e) => [e.id, Array.from({ length: e.sets }, () => ({ kg: e.kg, reps: e.reps, done: left-- > 0 }))])),
    clock: { bankedMs: minutes * 60_000, startedAt: null }, stretch, cardio: {},
  };
};
const walk = (n: number, slot: string, week: number, minutes: number, km: number): CardioLog => ({
  id: `c${n}`, title: `Walk / Jog, Day ${slot.slice(-1)}`, zone: 'Z2', activity: 'Walk / Jog', surface: 'Treadmill',
  minutes, km, effort: 'Easy', joints: 'Good', plan: { slot, week },
});

/** Two and a half believable weeks, ending today half way through the day. */
export const sampleState = (today: DateKey): HorizonState => {
  const START = 17;
  const first = addDays(today, -START);
  const s = freshState(first);
  s.sample = true;
  // The goals of someone further along, so the sample shows every size of number.
  s.targets = { ...s.targets, steps: 8000, kcal: 1900, protein: 110, carbs: 205, fat: 70, sugar: 25 };
  s.meds = MEDS;
  s.profile = { ...s.profile, startKg: 69.2, heightCm: 170, goalKg: 64, birth: '1996-05-10' };
  s.recapSeen = addDays(today, -1);
  s.bloods = [{ date: addDays(today, -190), vitD: 22, b12: 395, ferritin: 31, iron: 71, hemoglobin: 13.1, whiteCells: 6400, platelets: 262_000, glucose: 91, hba1c: 5.3, cholesterol: 188, ldl: 112, hdl: 55, triglycerides: 104, tsh: 2.31, creatinine: 0.78 }, { date: addDays(today, -12), vitD: 28, b12: 410, ferritin: 35, iron: 74, hemoglobin: 13.3, whiteCells: 6100, platelets: 255_000, glucose: 88, hba1c: 5.2, cholesterol: 176, ldl: 93, hdl: 58, triglycerides: 97, tsh: 2.18, creatinine: 0.8,
    ranges: { vitD: { from: 30, to: 100 }, b12: { from: 200, to: 900 }, ferritin: { from: 15, to: 150 }, iron: { from: 50, to: 170 }, hemoglobin: { from: 12, to: 16 }, whiteCells: { from: 4000, to: 10_000 }, platelets: { from: 150_000, to: 400_000 }, glucose: { from: 70, to: 99 }, hba1c: { to: 5.7 }, cholesterol: { to: 190 }, ldl: { to: 130 }, hdl: { from: 40 }, triglycerides: { to: 150 }, tsh: { from: 0.4, to: 4.5 }, creatinine: { from: 0.5, to: 1.1 } } }];
  const order: SplitId[] = ['upper', 'lower'];
  let lift = 2;
  let cards = 0;
  for (let i = 0; i < START; i++) {
    const date = addDays(first, i);
    const wd = weekday(date);
    const late = i % 5 === 3;
    const quiet = i === 6 || i === 13;
    const d: DayLog = emptyDay(s.targets);
    const lateYesterday = i > 0 && (i - 1) % 5 === 3;
    d.sleep = lateYesterday ? { bed: '00:20', wake: '06:55', quality: 'Fair' } : { bed: i % 2 ? '23:05' : '23:20', wake: i % 4 === 2 ? '06:30' : '06:55', quality: i % 3 ? 'Good' : 'Great' };
    d.checkIn = quiet ? { mood: 'Low', stress: 'Tense', energy: 'Sleepy' } : { mood: i % 3 ? 'Good' : 'Steady', stress: i % 4 ? 'Calm' : 'Tense', energy: lateYesterday ? 'Sleepy' : 'Steady' };
    d.waterMl = quiet ? 1000 : i % 4 === 1 ? 2750 : 1750 + (i % 3) * 250;
    d.meds = quiet ? ['vitd'] : ['vitd', 'omega', 'creatine', ...(i % 6 === 0 && [1, 3, 5].includes(wd) ? ['magnesium'] : [])];
    d.care = quiet ? [] : i % 3 === 0 ? ['morning', 'evening'] : ['morning'];
    if (!quiet && [1, 4, 8, 11, 14].includes(i)) d.care.push('meditation');
    d.cans = late ? ['10:40', '15:30'] : ['10:50'];
    d.meals = quiet ? { Lunch: [saved(0)] } : {
      Breakfast: [saved(2)], Lunch: [saved(0)], Snack: i % 2 ? [saved(3)] : [saved(1)],
      ...(i % 3 === 0 ? {} : { Dinner: [food('Grilled salmon', 140), food('Sweet potato, boiled', 180), ...(i % 5 === 2 ? [food('Brigadeiro', 60)] : [])] }),
    };
    if (!quiet && [0, 3].includes(i % 6)) {
      const id = order[lift % 2] ?? 'upper';
      lift += 1;
      d.lifts = { [id]: session(id, i % 4 === 0 ? 18 : 24, 46, i % 2 === 0) };
    }
    if (!quiet && (i === 2 || i === 9 || i === 15)) d.cardio = [walk(cards++, `day${(cards % 3) + 1}`, 1, 25, 1.8)];
    if (i === 8 || i === 14) d.mobility = MOBILITY.slice(0, 5).map((m) => m.id);
    d.steps = quiet ? 3100 : 5600 + ((i * 1370) % 4300);
    if (d.lifts.upper || d.lifts.lower) d.mobility = [...new Set([...d.mobility, ...STRETCHES.slice(0, 5)].map((m) => (typeof m === 'string' ? m : m.id)))];
    if (i >= START - 6 && !quiet) d.mobility = [...new Set([...d.mobility, ...movesFor(wd).map((m) => m.id)])];
    if (i % 3 === 0) d.weightKg = Math.round((69.2 - i * 0.1 + (i % 2 ? 0.2 : -0.1)) * 10) / 10;
    if (i === 1) d.assessments = [{ method: 'BIA', weightKg: 69, fatPct: 30.4, muscleKg: 26.8, more: scale(51, 6, 2.6, 15.6, 1392, 33) }, { method: 'Skinfold', weightKg: 69, fatPct: 26.8, more: folds(20.5, 16, 11, 14.5, 20, 27, 32) }];
    if (i === 8) d.assessments = [{ method: 'BIA', weightKg: 68.4, fatPct: 29.8, muscleKg: 26.9, more: scale(51.4, 6, 2.6, 15.7, 1398, 32) }, { method: 'Skinfold', weightKg: 68.4, fatPct: 26.1, more: folds(20, 15.5, 10.5, 14, 19, 25.5, 31.5) }];
    if (i === 14) d.assessments = [{ method: 'BIA', weightKg: 67.8, fatPct: 28.9, muscleKg: 27, more: scale(52.1, 5, 2.6, 15.9, 1404, 31) }, { method: 'Skinfold', weightKg: 67.8, fatPct: 25.1, more: folds(19, 15, 10, 13, 17.5, 24, 31) }];
    s.days[date] = d;
  }
  const t = emptyDay(s.targets);
  s.days[today] = {
    ...t,
    waterMl: 1750, meds: ['vitd', 'omega'], care: ['morning'], cans: ['11:30'],
    sleep: { bed: '23:14', wake: '06:52', quality: 'Good' },
    checkIn: { mood: 'Good', stress: 'Calm', energy: 'Steady' },
    meals: {
      Breakfast: [food('Sourdough bread', 60), food('Scrambled eggs', 110)],
      Lunch: [food('Grilled chicken breast', 180), food('White rice, cooked', 170), food('Pinto beans, cooked', 100), food('Extra virgin olive oil', 10), food('Greens and tomato salad', 120)],
      Snack: [food('Plain Greek yogurt', 170), food('Strawberries', 100), food('Rolled oats', 50), food('Almonds', 15)],
    },
    lifts: { upper: { ...session('upper', 7, 14, false), clock: { ...newStopwatch(), bankedMs: 14 * 60_000 } } },
  };
  s.split = splitFor(weekday(today));
  s.splitOn = today;
  s.run = { week: 1, monday: weekStart(today), repeat: false };
  return s;
};
