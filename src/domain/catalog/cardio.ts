import type { Block, CardioId, CardioMachine, CardioPlan, HorizonState } from '../types';

/** What the dials of each machine read, and how far each one goes. */
export interface Dial { key: 'a' | 'b'; name: 'Speed' | 'Incline' | 'Resistance' | 'Cadence'; unit: 'km/h' | '%' | 'level' | 'steps/min' | 'rpm'; max: number }
export const DIALS: Record<CardioMachine, readonly Dial[]> = {
  Treadmill: [{ key: 'a', name: 'Speed', unit: 'km/h', max: 20 }, { key: 'b', name: 'Incline', unit: '%', max: 15 }],
  Elliptical: [{ key: 'a', name: 'Resistance', unit: 'level', max: 25 }, { key: 'b', name: 'Cadence', unit: 'steps/min', max: 220 }],
  Bike: [{ key: 'a', name: 'Resistance', unit: 'level', max: 25 }, { key: 'b', name: 'Cadence', unit: 'rpm', max: 130 }],
  Stairs: [{ key: 'a', name: 'Speed', unit: 'km/h', max: 10 }],
};
export const MACHINES: readonly CardioMachine[] = ['Treadmill', 'Elliptical', 'Bike', 'Stairs'];

export interface Routine { id: CardioId; machine: CardioMachine; style: 'Intervals' | 'Incline' | 'Steady'; plan: CardioPlan }
const b = (min: number, a: number, second = 0): Block => ({ sec: Math.round(min * 60), a, b: second });
const intervals = (warm: Block, fast: Block, slow: Block, cool: Block, rounds = 5): CardioPlan => ({ warm, main: fast, slow, rounds, cool });
const steady = (warm: Block, main: Block, cool: Block): CardioPlan => ({ warm, main, slow: null, rounds: 1, cool });

/** Gentle starting points. Every number can be changed in the app. */
export const ROUTINES: readonly [Routine, ...Routine[]] = [
  { id: 'treadmill-intervals', machine: 'Treadmill', style: 'Intervals', plan: intervals(b(3, 4.5), b(1, 7.5), b(2, 5), b(2, 4)) },
  { id: 'treadmill-incline', machine: 'Treadmill', style: 'Incline', plan: steady(b(3, 4.5, 2), b(15, 4.8, 8), b(2, 4)) },
  { id: 'treadmill-steady', machine: 'Treadmill', style: 'Steady', plan: steady(b(3, 4.5), b(15, 5.5, 1), b(2, 4)) },
  { id: 'elliptical-intervals', machine: 'Elliptical', style: 'Intervals', plan: intervals(b(3, 3, 110), b(1, 8, 150), b(2, 4, 120), b(2, 2, 100)) },
  { id: 'elliptical-steady', machine: 'Elliptical', style: 'Steady', plan: steady(b(3, 3, 110), b(15, 5, 130), b(2, 2, 100)) },
  { id: 'bike-intervals', machine: 'Bike', style: 'Intervals', plan: intervals(b(3, 3, 70), b(1, 8, 90), b(2, 4, 75), b(2, 2, 65)) },
  { id: 'bike-steady', machine: 'Bike', style: 'Steady', plan: steady(b(3, 3, 70), b(15, 5, 80), b(2, 2, 65)) },
  { id: 'stairs-intervals', machine: 'Stairs', style: 'Intervals', plan: intervals(b(2, 2), b(1, 4), b(2, 2.5), b(2, 1.5), 4) },
  { id: 'stairs-steady', machine: 'Stairs', style: 'Steady', plan: steady(b(2, 2), b(10, 2.5), b(2, 1.5)) },
];
export const routineOf = (id: string): Routine | undefined => ROUTINES.find((r) => r.id === id);
/** Their own numbers when they changed them, the suggestion otherwise. */
export const planFor = (s: Pick<HorizonState, 'cardioPlans'>, r: Routine): CardioPlan => s.cardioPlans[r.id] ?? r.plan;

export type StepKind = 'warm' | 'fast' | 'slow' | 'steady' | 'cool';
export interface CardioStep extends Block { kind: StepKind; round: number }
export const stepsOf = (p: CardioPlan): CardioStep[] => [
  { ...p.warm, kind: 'warm', round: 0 },
  ...Array.from({ length: p.slow ? p.rounds : 1 }, (_, i): CardioStep[] => [
    { ...p.main, kind: p.slow ? 'fast' : 'steady', round: i + 1 },
    ...(p.slow ? [{ ...p.slow, kind: 'slow' as const, round: i + 1 }] : []),
  ]).flat(),
  { ...p.cool, kind: 'cool', round: 0 },
];
export const lengthOf = (p: CardioPlan): number => stepsOf(p).reduce((t, s) => t + s.sec, 0);

/** Where the clock is: the step, the seconds left in it, and what comes next. Null once the plan is through. */
export const stepAt = (p: CardioPlan, sec: number): { index: number; step: CardioStep; left: number; next: CardioStep | null } | null => {
  const steps = stepsOf(p);
  let end = 0;
  for (const [index, step] of steps.entries()) {
    end += step.sec;
    if (sec < end) return { index, step, left: Math.ceil(end - sec), next: steps[index + 1] ?? null };
  }
  return null;
};
