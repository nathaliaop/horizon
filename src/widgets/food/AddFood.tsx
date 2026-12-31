import { addFood } from '@/domain/actions';
import type { MealName } from '@/domain/types';
import { useDay } from '@/state/day';
import { AiMeal } from './AiMeal';
import { SavedMeals } from './SavedMeals';
import { ScanFood } from './ScanFood';
import { SearchFood } from './SearchFood';

const WAYS = { Search: SearchFood, Barcode: ScanFood, Saved: SavedMeals, 'AI Meal': AiMeal } as const;
export type FoodWay = keyof typeof WAYS;

/** One window per way of adding. The four buttons on the Nutrition screen choose between them. */
export const AddFood = ({ way, meal, onClose }: { way: FoodWay; meal: MealName; onClose: () => void }) => {
  const { run } = useDay();
  const Way = WAYS[way];
  return <Way meal={meal} onAdd={(items) => { run(addFood(meal, items)); onClose(); }} onClose={onClose} />;
};
