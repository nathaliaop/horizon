import { say, t } from '@/i18n';
import { useState } from 'react';
import { removeFood, resizeFood } from '@/domain/actions';
import { resized } from '@/domain/nutrition';
import type { FoodEntry, MealName } from '@/domain/types';
import { useDay } from '@/state/day';
import { Btn, Popup } from '@/ui/kit';
import { Portion } from './parts';

/** A food already logged: fix the amount, or take it out. */
export const FoodPopup = ({ food, meal, onClose }: { food: FoodEntry; meal: MealName; onClose: () => void }) => {
  const { run } = useDay();
  const [grams, setGrams] = useState(Math.round(food.grams));
  return (
    <Popup title={say(meal)} label={say(food.name)} onClose={onClose}>
      <Portion name={say(food.name)} macros={resized(food, grams)} approx={food.approx} grams={grams} onGrams={setGrams} />
      <Btn kind="main" big disabled={!grams} onClick={() => { run(resizeFood(meal, food.id, grams)); onClose(); }}>{t('Save')}</Btn>
      <Btn onClick={() => { run(removeFood(meal, food.id)); onClose(); }}>{t('Remove from {meal}', { meal: say(meal).toLowerCase() })}</Btn>
    </Popup>
  );
};
