import type { FoodSource, Macros, Micros } from '../types';
import { TACO } from './taco';

export interface Food {
  id: string;
  name: string;
  /** Portuguese name, searched too. */
  pt: string;
  source: FoodSource;
  per100: Macros;
  /** Per 100 g as well. */
  micros: Micros;
  portion: number;
  /** The added sugar is an estimate. */
  approx?: true;
}
type Row = [name: string, pt: string, source: FoodSource, kcal: number, protein: number, carbs: number, fat: number, sugar: number, portion: number, fibre: number, calcium: number, iron: number];

/** The everyday foods, per 100 g, under short names and with a usual portion. USDA is SR Legacy (April 2018), rounded. It has no added sugar, so that column is ours. */
const ROWS: Row[] = [
  ['Grilled chicken breast', 'peito de frango grelhado', 'TACO', 159, 32, 0, 2.5, 0, 150, 0, 5, 0.3],
  ['White rice, cooked', 'arroz branco cozido', 'TACO', 128, 2.5, 28.1, 0.2, 0, 150, 1.6, 4, 0.1],
  ['Plain Greek yogurt', 'iogurte grego natural', 'USDA', 59, 10, 3.6, 0.4, 0, 170, 0, 110, 0.1],
  ['Banana prata', 'banana prata', 'TACO', 98, 1.3, 26, 0.1, 0, 90, 2, 8, 0.4],
  ['Boiled egg', 'ovo cozido', 'TACO', 146, 13.3, 0.6, 9.5, 0, 50, 0, 49, 1.5],
  ['Grilled salmon', 'salmão grelhado', 'TACO', 243, 26.1, 0, 14.5, 0, 140, 0, 15, 0.4],
  ['Pinto beans, cooked', 'feijão carioca cozido', 'TACO', 76, 4.8, 13.6, 0.5, 0, 100, 8.5, 27, 1.3],
  ['Black beans, cooked', 'feijão preto cozido', 'TACO', 77, 4.5, 14, 0.5, 0, 100, 8.4, 29, 1.5],
  ['Brown rice, cooked', 'arroz integral cozido', 'TACO', 124, 2.6, 25.8, 1, 0, 150, 2.7, 5, 0.3],
  ['French bread roll', 'pão francês', 'TACO', 300, 8, 58.6, 3.1, 0, 50, 2.3, 16, 1],
  ['Sourdough bread', 'pão de fermentação natural', 'USDA', 272, 10.8, 51.9, 2.4, 1, 60, 2.2, 52, 3.9],
  ['Whole wheat bread', 'pão integral', 'TACO', 253, 9.4, 49.9, 3.7, 4, 50, 6.9, 132, 3],
  ['Scrambled eggs', 'ovos mexidos', 'USDA', 149, 10, 1.6, 11, 0, 110, 0, 66, 1.3],
  ['Tapioca', 'goma de tapioca', 'Estimate', 240, 0, 60, 0, 0, 60, 0.2, 27, 0.5],
  ['Couscous, corn', 'cuscuz de milho', 'TACO', 113, 2.2, 25.3, 0.7, 0, 120, 2.1, 2, 0.2],
  ['Cheese bread', 'pão de queijo', 'TACO', 363, 5.1, 34.2, 24.6, 0, 40, 0.6, 102, 0.3],
  ['Minas cheese', 'queijo minas frescal', 'TACO', 264, 17.4, 3.2, 20.2, 0, 30, 0, 579, 0.9],
  ['Mozzarella', 'queijo muçarela', 'TACO', 330, 22.6, 3, 25.2, 0, 30, 0, 875, 0.3],
  ['Cottage cheese', 'queijo cottage', 'USDA', 98, 11.1, 3.4, 4.3, 0, 80, 0, 83, 0.1],
  ['Whole milk', 'leite integral', 'USDA', 61, 3.2, 4.8, 3.3, 0, 200, 0, 113, 0],
  ['Whey protein', 'whey protein', 'USDA', 352, 78.1, 6.3, 1.6, 0, 30, 3.1, 469, 1.1],
  ['Rolled oats', 'aveia em flocos', 'TACO', 394, 13.9, 66.6, 8.5, 0, 40, 9.1, 48, 4.4],
  ['Lean ground beef', 'carne moída patinho', 'TACO', 219, 35.9, 0, 7.3, 0, 120, 0, 5, 3],
  ['Sirloin steak', 'contrafilé alcatra grelhada', 'TACO', 241, 31.9, 0, 11.6, 0, 120, 0, 5, 3.2],
  ['Tilapia, grilled', 'tilápia grelhada', 'USDA', 128, 26.2, 0, 2.7, 0, 130, 0, 14, 0.7],
  ['Canned tuna', 'atum em lata', 'USDA', 116, 25.5, 0, 0.8, 0, 60, 0, 11, 1.5],
  ['Shrimp, cooked', 'camarão cozido', 'TACO', 90, 19, 0, 1, 0, 100, 0, 90, 1.3],
  ['Pork loin', 'lombo de porco assado', 'TACO', 210, 35.7, 0, 6.4, 0, 120, 0, 20, 0.5],
  ['Tofu', 'tofu', 'USDA', 76, 8.1, 1.9, 4.8, 0, 100, 0.3, 350, 5.4],
  ['Lentils, cooked', 'lentilha cozida', 'TACO', 93, 6.3, 16.3, 0.5, 0, 100, 7.9, 16, 1.5],
  ['Chickpeas, cooked', 'grão de bico cozido', 'USDA', 164, 8.9, 27.4, 2.6, 0, 100, 7.6, 49, 2.9],
  ['Sweet potato, boiled', 'batata doce cozida', 'TACO', 77, 0.6, 18.4, 0.1, 0, 150, 2.2, 17, 0.2],
  ['Potato, boiled', 'batata inglesa cozida', 'TACO', 52, 1.2, 11.9, 0, 0, 150, 1.3, 4, 0.2],
  ['Cassava, boiled', 'mandioca aipim macaxeira cozida', 'TACO', 125, 0.6, 30.1, 0.3, 0, 120, 1.6, 19, 0.1],
  ['Pasta, cooked', 'macarrão cozido', 'USDA', 158, 5.8, 30.9, 0.9, 0, 160, 1.8, 7, 0.5],
  ['Farofa', 'farofa', 'TACO', 406, 2.1, 80.3, 9.1, 0, 30, 7.8, 66, 1.4],
  ['Greens and tomato salad', 'salada de folhas e tomate alface', 'Estimate', 18, 1.1, 3.4, 0.2, 0, 120, 1.5, 25, 0.3],
  ['Broccoli, cooked', 'brócolis cozido', 'TACO', 25, 2.1, 4.4, 0.5, 0, 100, 3.4, 51, 0.5],
  ['Carrot, raw', 'cenoura crua', 'TACO', 34, 1.3, 7.7, 0.2, 0, 80, 3.2, 23, 0.2],
  ['Avocado', 'abacate', 'TACO', 96, 1.2, 6, 8.4, 0, 100, 6.3, 8, 0.2],
  ['Papaya', 'mamão papaia', 'TACO', 40, 0.5, 10.4, 0.1, 0, 150, 1, 22, 0.2],
  ['Apple', 'maçã', 'TACO', 56, 0.3, 15.2, 0, 0, 130, 1.3, 2, 0.1],
  ['Orange', 'laranja', 'TACO', 37, 1, 8.9, 0.1, 0, 140, 0.8, 22, 0.1],
  ['Mango', 'manga', 'TACO', 64, 0.4, 16.7, 0.3, 0, 140, 1.6, 12, 0.1],
  ['Strawberries', 'morango', 'TACO', 30, 0.9, 6.8, 0.3, 0, 100, 1.7, 11, 0.3],
  ['Pineapple', 'abacaxi', 'TACO', 48, 0.9, 12.3, 0.1, 0, 120, 1, 22, 0.3],
  ['Açaí with syrup', 'açaí com xarope', 'TACO', 110, 0.7, 21.5, 3.7, 14, 200, 1.7, 22, 0.3],
  ['Almonds', 'amêndoas', 'USDA', 579, 21.2, 21.6, 49.9, 0, 15, 12.5, 269, 3.7],
  ['Brazil nuts', 'castanha do pará', 'TACO', 643, 14.5, 15.1, 63.5, 0, 10, 7.9, 146, 2.3],
  ['Cashews', 'castanha de caju', 'TACO', 570, 18.5, 29.1, 46.3, 0, 20, 3.7, 33, 5.2],
  ['Peanut butter', 'pasta de amendoim', 'USDA', 598, 22.2, 22.3, 51.4, 0, 20, 5, 49, 1.7],
  ['Extra virgin olive oil', 'azeite de oliva', 'USDA', 884, 0, 0, 100, 0, 10, 0, 1, 0.6],
  ['Butter', 'manteiga', 'TACO', 726, 0.4, 0.1, 82.4, 0, 8, 0, 9, 0.2],
  ['Dark chocolate 70%', 'chocolate amargo', 'USDA', 598, 7.8, 45.9, 42.6, 24, 20, 10.9, 73, 11.9],
  // A tin of condensed milk (395 g), 30 g of cocoa and 15 g of butter, cooked down to 385 g.
  ['Brigadeiro', 'brigadeiro', 'Estimate', 367, 9.4, 63.0, 11.2, 46, 20, 2.9, 263, 1.2],
  ['Honey', 'mel', 'TACO', 309, 0, 84, 0, 82, 10, 0, 10, 0.3],
  ['Vegetable soup', 'sopa de legumes', 'Estimate', 45, 1.8, 8, 0.8, 0, 300, 1, 15, 0.4],
  ['Pizza, mozzarella', 'pizza de muçarela', 'USDA', 266, 11.4, 33.3, 9.7, 2, 110, 2.3, 188, 2.5],
];
export const FOODS: readonly [Food, ...Food[]] = ROWS.map(([name, pt, source, kcal, protein, carbs, fat, sugar, portion, fibre, calcium, iron], i): Food => (
  { id: `f${i}`, name, pt, source, per100: { kcal, protein, carbs, fat, sugar }, micros: { fibre, calcium, iron }, portion, ...(source === 'Estimate' && sugar ? { approx: true as const } : {}) }
)) as [Food, ...Food[]];
/** Everyday foods first, then the rest of the TACO table. */
export const ALL_FOODS: readonly Food[] = [...FOODS, ...TACO.map(([name = '', pt = '', ...n], i): Food => {
  const [kcal = 0, protein = 0, carbs = 0, fat = 0, sugar = 0, fibre = 0, calcium = 0, iron = 0] = n.map((x) => Number(x.replace('~', '')));
  return { id: `t${i}`, name, pt, source: 'TACO', per100: { kcal, protein, carbs, fat, sugar }, micros: { fibre, calcium, iron }, portion: 100, ...(n[4]?.startsWith('~') ? { approx: true as const } : {}) };
})];

export interface SavedMeal extends Macros {
  id: string;
  name: string;
  detail: string;
  grams: number;
  /** Per 100 g, added up from what is in it. */
  micros: Micros;
}
export const SAVED_MEALS: readonly SavedMeal[] = [
  { id: 'lunch-bowl', name: 'Usual lunch bowl', detail: 'Chicken, rice, beans', grams: 450, micros: { fibre: 2.4, calcium: 11, iron: 0.4 }, kcal: 580, protein: 67, carbs: 62, fat: 6, sugar: 0 },
  { id: 'whey-banana', name: 'Whey and banana', detail: '30 g and 90 g', grams: 120, micros: { fibre: 2.3, calcium: 123, iron: 0.6 }, kcal: 194, protein: 25, carbs: 25, fat: 1, sugar: 0 },
  { id: 'toast-eggs', name: 'Toast and eggs', detail: 'Sourdough, 2 eggs', grams: 160, micros: { fibre: 0.8, calcium: 50, iron: 2.4 }, kcal: 312, protein: 16, carbs: 33, fat: 12, sugar: 1 },
  { id: 'yogurt-berries', name: 'Yogurt and berries', detail: 'With oats, 40 g', grams: 290, micros: { fibre: 1.7, calcium: 74, iron: 0.7 }, kcal: 278, protein: 23, carbs: 39, fat: 3, sugar: 0 },
];
