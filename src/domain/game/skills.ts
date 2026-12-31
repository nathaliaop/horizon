import type { Id, SkillId } from '../types';

export type Pillar = 'Body' | 'Mind' | 'Emotion';
export interface Skill {
  id: SkillId;
  name: string;
  habit: string;
  pillar: Pillar;
  /** What makes it grow. */
  feeds: readonly string[];
}
export const SKILLS: readonly [Skill, ...Skill[]] = [
  { id: 'resilience', name: 'Resilience', habit: 'Strength', pillar: 'Body', feeds: ['Strength sets', 'Finished sessions', 'Creatine'] },
  { id: 'vigor', name: 'Vigor', habit: 'Zone 2', pillar: 'Body', feeds: ['Zone 2 minutes', 'Zone 2 after lifting'] },
  { id: 'athletics', name: 'Athletics', habit: 'VO₂ max', pillar: 'Body', feeds: ['Hard, low-impact sessions'] },
  { id: 'acrobatics', name: 'Acrobatics', habit: 'Mobility', pillar: 'Body', feeds: ['The Stability routine', 'Stretching'] },
  { id: 'survival', name: 'Survival', habit: 'Nutrition', pillar: 'Mind', feeds: ['Water', 'Logged meals', 'Protein', 'Weigh-ins'] },
  { id: 'perception', name: 'Perception', habit: 'Meditation', pillar: 'Mind', feeds: ['Meditation', 'Restful nights'] },
  { id: 'discipline', name: 'Discipline', habit: 'Sugar and caffeine', pillar: 'Emotion', feeds: ['Low sugar', 'Early caffeine', 'Calories on target'] },
  { id: 'persuasion', name: 'Persuasion', habit: 'Skincare', pillar: 'Emotion', feeds: ['Morning skincare', 'Evening skincare', 'Meds for hair or skin'] },
];
export const skillOf = (id: SkillId): Skill => SKILLS.find((s) => s.id === id) ?? SKILLS[0];

export const DICE = ['d4', 'd6', 'd8', 'd10', 'd12'] as const;
export type Die = (typeof DICE)[number];
/** The die some steps up the ladder, never past the ends. */
export const stepUp = (die: Die, by: number): Die => DICE[Math.max(0, Math.min(DICE.length - 1, DICE.indexOf(die) + by))] ?? die;
export const STEPS_PER_DIE = 5;
export const MAX_STEPS = STEPS_PER_DIE * (DICE.length - 1);
/** Skill points one step costs, by die, in tenths, so a 10% buff stays a whole number. Early steps come quickly, and the last die takes most of a year (`tests/year.test.ts`). */
const STEP_COST = [160, 750, 1700, 2700, Infinity] as const;

export interface SkillProgress { steps: number; points: number }
export const FRESH_SKILL: SkillProgress = { steps: 0, points: 0 };

export const rankOf = (p: SkillProgress): number => Math.min(DICE.length - 1, Math.floor(p.steps / STEPS_PER_DIE));
export const dieOf = (p: SkillProgress): Die => DICE[rankOf(p)] ?? 'd4';
export const stepCost = (p: SkillProgress): number => STEP_COST[rankOf(p)] ?? Infinity;
/** What a finished map goal is worth: a whole step, or the last one again for a skill at its peak. */
export const stepWorth = (p: SkillProgress): number => STEP_COST[Math.min(rankOf(p), DICE.length - 2)] ?? 0;
export const stepInDie = (p: SkillProgress): number => (p.steps >= MAX_STEPS ? STEPS_PER_DIE : p.steps % STEPS_PER_DIE);
/** 0 to 1 across all five dice, for the star. */
export const reach = (p: SkillProgress): number =>
  Math.min(1, (1 + p.steps / STEPS_PER_DIE + (p.steps < MAX_STEPS ? p.points / stepCost(p) / STEPS_PER_DIE : 0)) / DICE.length);

export const addPoints = (p: SkillProgress, points: number): SkillProgress => {
  let { steps } = p;
  let left = p.points + points;
  while (steps < MAX_STEPS && left >= stepCost({ steps, points: 0 })) {
    left -= stepCost({ steps, points: 0 });
    steps += 1;
  }
  return { steps, points: steps >= MAX_STEPS ? 0 : left };
};
export const addStep = (p: SkillProgress): SkillProgress =>
  p.steps >= MAX_STEPS ? p : { ...p, steps: p.steps + 1 };

export type SkillMap = Record<SkillId, SkillProgress>;
export const freshSkills = (): SkillMap =>
  Object.fromEntries(SKILLS.map((s) => [s.id, FRESH_SKILL])) as Record<Id, SkillProgress> as SkillMap;
