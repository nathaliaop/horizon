import { say, t } from '../../i18n';
import { factsOf, medsDue, sessionsOf, shareDone, sleepMinutes, doneSets, dayOf, outliveMoves, stretchMoves, type DayFacts } from '../day';
import type { DateKey } from '../dates';
import { mealsLogged } from '../nutrition';
import { splitOf } from '../catalog/workouts';
import type { DayLog, HorizonState, SkillId } from '../types';

/** Something done that feeds a skill. The skills do the climbing. */
export interface Deed {
  id: string;
  label: string;
  skill: SkillId;
  points: number;
  /** Judged after midnight, and paid in the morning recap. */
  overnight?: true;
}

/** A hard day: the guide only suggests restful things. */
export const isCampDay = (day: DayLog): boolean => {
  const slept = sleepMinutes(day.sleep);
  return (slept > 0 && slept < 360) || day.checkIn.stress === 'High' || day.checkIn.energy === 'Sleepy'
    || day.notes.some((n) => n === 'Sore' || n === 'Cramps' || n === 'Sick');
};

/** Everything done that builds a skill, once. Logging alone (a check-in, a glass, steps) is not a deed. */
export const deedsOf = (s: HorizonState, date: DateKey, over: boolean, now = 0, facts: DayFacts = factsOf(dayOf(s, date), over, now)): Deed[] => {
  const day = dayOf(s, date);
  const out: Deed[] = [];
  const add = (id: string, label: string, skill: SkillId, points: number, overnight = false) => {
    if (points > 0) out.push({ id, label, skill, points, ...(overnight ? { overnight: true as const } : {}) });
  };

  add('water', 'Water', 'survival', facts.hydrated ? 3 : 0);
  for (const med of s.meds) if (day.meds.includes(med.id)) add(`med-${med.id}`, med.name, med.skill, 1);
  if (medsDue(s, date).length > 0 && medsDue(s, date).every((m) => day.meds.includes(m.id))) add('meds-all', 'Every med taken', 'persuasion', 1);
  if (day.care.includes('morning')) add('morning', 'Morning skincare', 'persuasion', 3);
  if (day.care.includes('evening')) add('evening', 'Evening skincare', 'persuasion', 3);
  if (facts.meditated) add('meditation', 'Meditation', 'perception', 6);

  if (day.sleep) add('sleep', 'Sleep logged', 'perception', 1);
  if (facts.rested) add('rested', 'A restful night', 'perception', 3);

  const meals = mealsLogged(day);
  add('meals', meals === 1 ? t('1 meal logged') : t('{n} meals logged', { n: meals }), 'survival', meals);
  if (facts.protein) add('protein', 'Protein goal', 'survival', 3);
  if (facts.weighIn) add('weigh', 'Weigh-in', 'survival', 1);
  if (day.assessments.length) add('assessment', 'Body assessment', 'survival', 2);

  for (const [id, session] of sessionsOf(day)) {
    const sets = doneSets(session);
    add(`sets-${id}`, t('{n} sets, {x}', { n: sets, x: say(splitOf(id).short) }), 'resilience', Math.round(9 * shareDone(session)));
    if (session.stretch) add(`stretch-${id}`, 'Stretching', 'acrobatics', 2);
  }
  if (facts.lifts) add('session', 'Strength session', 'resilience', 6 * facts.lifts);
  add('easy', t('{n} min of zone 2', { n: facts.easyMin }), 'vigor', Math.min(16, Math.round(facts.easyMin / 2.5)));
  if (facts.hardSessions) add('hard', 'Hard cardio', 'athletics', 14 * facts.hardSessions);
  const [outlive, stretches] = [outliveMoves(day), stretchMoves(day)];
  add('mobility', t('{n} stability moves', { n: outlive }), 'acrobatics', Math.min(16, outlive * 2));
  add('stretches', t('{n} stretches', { n: stretches }), 'acrobatics', stretches);

  if (facts.onTarget) add('kcal', 'Calories on target', 'discipline', 3, true);
  if (facts.lowSugar) add('sugar', 'Low sugar day', 'discipline', 3, true);
  if (facts.earlyCaffeine) add('caffeine', 'No late caffeine', 'discipline', 2, true);
  return out;
};
