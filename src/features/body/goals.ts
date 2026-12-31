import { num } from '@/i18n';
import { bodyGoal, type DatedAssessment } from '@/domain/body';

/** The goals for fat and lean, from the first assessment of a method. In both units, like the numbers beside them. */
export const goalsFrom = (first: DatedAssessment | undefined, goal: number) => {
  const aim = bodyGoal(first, goal);
  return { aim, fat: aim ? `${num(aim.fatPct, 1)}% · ${num(goal - aim.leanKg, 1)} kg` : '', lean: aim ? `${num(100 - aim.fatPct, 1)}% · ${num(aim.leanKg, 1)} kg` : '' };
};
