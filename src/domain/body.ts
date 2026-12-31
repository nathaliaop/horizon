import { addDays, daysBetween, type DateKey } from './dates';
import type { Assessment, HorizonState, Method, ReadingName, Readings } from './types';

export interface WeighIn { date: DateKey; kg: number }
export const weighIns = (s: HorizonState): WeighIn[] =>
  Object.entries(s.days).flatMap(([date, d]) => (d.weightKg === undefined ? [] : [{ date, kg: d.weightKg }]))
    .sort((a, b) => a.date.localeCompare(b.date));

/** Reads a typed weight. "67,9", "67.9" and plain "679" all mean 67.9. Null while it makes no sense. */
export const readKg = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  if (text.trim() === '' || !Number.isFinite(n)) return null;
  const kg = Math.round((n >= 350 && /^\d+$/.test(text) ? n / 10 : n) * 10) / 10;
  return kg >= 30 && kg <= 250 ? kg : null;
};

export interface TrendPoint extends WeighIn { avg: number }
/** Mean of the weigh-ins in the seven days that end on each point. */
export const trend = (all: readonly WeighIn[]): TrendPoint[] =>
  all.map((p, i) => {
    const from = addDays(p.date, -6);
    const near = all.slice(0, i + 1).filter((q) => q.date >= from);
    return { ...p, avg: near.reduce((t, q) => t + q.kg, 0) / near.length };
  });

/** The same weigh-ins, divided by height squared. */
export const bmiTrend = (points: readonly TrendPoint[], heightCm: number): TrendPoint[] =>
  (heightCm <= 0 ? [] : points).map((p) => ({ ...p, kg: p.kg / (heightCm / 100) ** 2, avg: p.avg / (heightCm / 100) ** 2 }));

export const MONTH_DAYS = 30.44;
/** Kilos per week over the last four weeks, from the averages. Negative means losing. */
export const weeklyRate = (points: readonly TrendPoint[]): number | null => {
  const last = points.at(-1);
  if (!last) return null;
  const first = points.find((p) => p.date >= addDays(last.date, -28));
  if (!first) return null;
  const days = daysBetween(first.date, last.date);
  return days < 7 ? null : ((last.avg - first.avg) / days) * 7;
};

export const goalDate = (points: readonly TrendPoint[], goalKg: number, today: DateKey): DateKey | null => {
  const rate = weeklyRate(points);
  const last = points.at(-1);
  if (goalKg <= 0 || !last || rate === null || last.avg <= goalKg || rate > -0.05) return null;
  const days = Math.round(((last.avg - goalKg) / -rate) * 7);
  return days > 730 ? null : addDays(today, days);
};

/** About a quarter of the weight lost is lean, even with lifting and enough protein. */
const LEAN_LOST = 0.25;
/** Fat and lean at the weight goal, from the first assessment of a method, so that the goal stays put while the numbers move. */
export const bodyGoal = (first: DatedAssessment | undefined, goalKg: number): { fatPct: number; leanKg: number } | undefined => {
  if (!first || goalKg <= 0) return undefined;
  const leanKg = Math.min(first.leanKg - LEAN_LOST * Math.max(0, first.weightKg - goalKg), goalKg * 0.97);
  return { leanKg, fatPct: (1 - leanKg / goalKg) * 100 };
};
/** When the goal comes at the pace they chose, however far that is. */
export const plannedDate = (points: readonly TrendPoint[], goalKg: number, paceKg: number, today: DateKey): DateKey | null => {
  const last = points.at(-1);
  return goalKg <= 0 || !last || last.avg <= goalKg || paceKg <= 0 ? null : addDays(today, Math.round(((last.avg - goalKg) / paceKg) * MONTH_DAYS));
};
/** 0 to 1, from the lowest average ever reached, so a heavier week never takes progress away. */
export const goalProgress = (points: readonly TrendPoint[], startKg: number, goalKg: number): number => {
  if (goalKg <= 0 || !points.length || startKg <= goalKg) return 0;
  const best = Math.min(...points.map((p) => p.avg));
  return Math.min(1, Math.max(0, (startKg - best) / (startKg - goalKg)));
};

export interface DatedAssessment extends Assessment { date: DateKey; fatKg: number; leanKg: number }
/** One method at a time: skinfold and BIA are never mixed. */
export const assessmentsOf = (s: HorizonState, method: Method): DatedAssessment[] =>
  Object.entries(s.days).sort(([a], [b]) => a.localeCompare(b)).flatMap(([date, d]) =>
    d.assessments.filter((a) => a.method === method).map((a) => {
      const fatKg = (a.weightKg * a.fatPct) / 100;
      return { ...a, date, fatKg, leanKg: a.weightKg - fatKg };
    }));

export const FOLDS = ['Tricep', 'Subscapular', 'Chest', 'Midaxillary', 'Suprailiac', 'Abdominal', 'Thigh'] as const;
export interface Reading { name: ReadingName; unit: string; low: number; high: number; digits: 0 | 1 }
/** What a report can say beyond weight and fat, with the limits a number has to be within to be believed. */
export const READINGS: readonly Reading[] = [
  ...FOLDS.map((name): Reading => ({ name, unit: ' mm', low: 1, high: 90, digits: 1 })),
  { name: 'Body water', unit: '%', low: 20, high: 80, digits: 1 },
  { name: 'Visceral fat', unit: '', low: 1, high: 60, digits: 0 },
  { name: 'Bone mass', unit: ' kg', low: 0.5, high: 8, digits: 1 },
  { name: 'Body protein', unit: '%', low: 5, high: 35, digits: 1 },
  { name: 'Resting burn', unit: ' kcal', low: 600, high: 4000, digits: 0 },
  { name: 'Metabolic age', unit: '', low: 8, high: 110, digits: 0 },
  { name: 'Waist', unit: ' cm', low: 40, high: 200, digits: 1 },
  { name: 'Hip', unit: ' cm', low: 50, high: 220, digits: 1 },
  { name: 'Arm', unit: ' cm', low: 10, high: 80, digits: 1 },
];
export interface ShownReading extends Reading { value: number; before: number | undefined }
/** The extra numbers of the latest report, next to the last time each was measured. */
export const readingsOf = (list: readonly { more?: Readings }[]): ShownReading[] => READINGS.flatMap((r) => {
  const value = list.at(-1)?.more?.[r.name];
  return value === undefined ? [] : [{ ...r, value, before: list.slice(0, -1).map((a) => a.more?.[r.name]).filter((v) => v !== undefined).at(-1) }];
});
/** Jackson, Pollock and Ward seven-site equation for women, then Siri. */
/** Below this a difference between two assessments says nothing: water alone moves more. */
export const SAME_KG = 0.5;
interface Weighed { date: DateKey; fatKg: number; leanKg: number; muscleKg?: number | undefined }
export interface BodyShift { since: DateKey; fat: number; other: number; part: 'muscle' | 'lean'; /** Of what was lost when both went down, the share that was fat. */ fatShare: number | null }
/** What changed from one assessment to the next of the same method. The muscle speaks when both have it, or the whole lean mass. Small differences are 0. */
export const shiftOf = (now: Weighed, before: Weighed): BodyShift => {
  const part = now.muscleKg && before.muscleKg ? 'muscle' : 'lean';
  const real = (a: number, b: number) => { const d = Math.round((a - b) * 10) / 10; return Math.abs(d) < SAME_KG ? 0 : d; };
  const fat = real(now.fatKg, before.fatKg);
  const lean = real(now.leanKg, before.leanKg);
  return { since: before.date, fat, other: part === 'muscle' ? real(now.muscleKg!, before.muscleKg!) : lean, part, fatShare: fat < 0 && lean < 0 ? Math.round((fat / (fat + lean)) * 100) : null };
};
/** Whole years on a day. */
export const ageOn = ({ birth, age }: { birth?: DateKey | undefined; age?: number | undefined }, date: DateKey): number | undefined =>
  birth ? Number(date.slice(0, 4)) - Number(birth.slice(0, 4)) - (date.slice(5) < birth.slice(5) ? 1 : 0) : age;
export const fatFromFolds = (mm: readonly number[], age: number): number | null => {
  if (mm.length !== FOLDS.length || mm.some((v) => !(v > 0)) || !(age > 0)) return null;
  const sum = mm.reduce((a, b) => a + b, 0);
  const density = 1.097 - 0.00046971 * sum + 0.00000056 * sum ** 2 - 0.00012828 * age;
  return Math.round((495 / density - 450) * 10) / 10;
};
