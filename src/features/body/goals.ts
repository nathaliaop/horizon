import { num } from '@/i18n';
import { bodyGoal, type DatedAssessment } from '@/domain/body';

/** The goal for fat, from the first assessment of a method, in both units. Lean has none on screen: what is expected of it is less than today, and that read as a plan to lose muscle. */
export const goalsFrom = (first: DatedAssessment | undefined, goal: number) => {
  const aim = bodyGoal(first, goal);
  return { aim, fat: aim ? `${num(aim.fatPct, 1)}% · ${num(goal - aim.leanKg, 1)} kg` : '' };
};
