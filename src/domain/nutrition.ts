import { ALL_FOODS, FOODS, type Food } from './catalog/foods';
import { MEALS, type DayLog, type FoodEntry, type Macros } from './types';

export const NO_MACROS: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0, sugar: 0 };
const KEYS = ['kcal', 'protein', 'carbs', 'fat', 'sugar'] as const;

export const addMacros = (a: Macros, b: Macros): Macros => {
  const out = { ...NO_MACROS };
  for (const k of KEYS) out[k] = a[k] + b[k];
  return out;
};
export const portionOf = (per100: Macros, grams: number): Macros => {
  const out = { ...NO_MACROS };
  for (const k of KEYS) out[k] = Math.round(per100[k] * grams) / 100;
  return out;
};
export const sumMacros = (items: readonly Macros[]): Macros => items.reduce(addMacros, NO_MACROS);
export const entriesOf = (day: DayLog): FoodEntry[] => MEALS.flatMap((m) => day.meals[m] ?? []);
export const mealsLogged = (day: DayLog): number => MEALS.filter((m) => day.meals[m]?.length).length;

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Every typed word must appear, in English or Portuguese, accents ignored. Whole beginnings come before hits inside a word. Nothing typed shows the everyday foods. */
export const searchFoods = (query: string): Food[] => {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...FOODS];
  const found = ALL_FOODS.flatMap((food) => {
    const hay = ` ${plain(`${food.name} ${food.pt}`).replace(/[^a-z0-9%]+/g, ' ')}`;
    return words.every((w) => hay.includes(w)) ? [{ food, inside: words.some((w) => !hay.includes(` ${w}`)) }] : [];
  });
  return [...found.filter((x) => !x.inside), ...found.filter((x) => x.inside)].map((x) => x.food);
};

const SMALL_WORDS = new Set(['with', 'and', 'com', 'de', 'do', 'da', 'about', 'cooked', 'grilled', 'cozido', 'cozida', 'grelhado', 'grelhada', 'plain', 'white', 'raw']);
const wordsOf = (s: string) => plain(s).split(/[^a-z]+/).filter((w) => w.length > 2 && !SMALL_WORDS.has(w)).map((w) => w.replace(/s$/, ''));

/** Offline guess for a described meal: splits it into parts and matches each to the table. */
export const estimateFromText = (text: string): Omit<FoodEntry, 'id'>[] =>
  text.split(/,|\+|;|\n|\band\b|\be\b|\bcom\b|\bwith\b/i).flatMap((part) => {
    const words = wordsOf(part.replace(/\d+\s*(g|ml)\b/i, ''));
    if (!words.length) return [];
    let best: Food | undefined;
    let bestScore = 0;
    for (const f of ALL_FOODS) {
      const names = [...wordsOf(f.name), ...wordsOf(f.pt)];
      const score = words.filter((w) => names.includes(w)).length;
      if (score > bestScore) { best = f; bestScore = score; }
    }
    if (!best) return [];
    const typed = Number(/(\d+)\s*(?:g|ml)\b/i.exec(part)?.[1]);
    const grams = typed > 0 && typed < 2000 ? typed : best.portion;
    return [{ name: best.name, grams, source: 'Estimate' as const, ...(best.approx ? { approx: best.approx } : {}), ...portionOf(best.per100, grams) }];
  });
/** The same food in another amount. An unchanged amount keeps its numbers exactly. */
export const resized = (f: FoodEntry, grams: number): Macros & { grams: number } => {
  const k = f.grams > 0 ? grams / f.grams : 1;
  return { grams, kcal: f.kcal * k, protein: f.protein * k, carbs: f.carbs * k, fat: f.fat * k, sugar: f.sugar * k };
};
