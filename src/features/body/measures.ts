import { num } from '@/i18n';
import type { DatedAssessment } from '@/domain/body';
import { signed } from './Change';

export type Measured = 'fat' | 'lean';
interface Measure { name: 'Body fat' | 'Lean mass'; unit: string; main: (a: DatedAssessment) => number; also: (a: DatedAssessment) => string; delta: (a: DatedAssessment) => number; moved: (was: DatedAssessment, now: DatedAssessment) => string }
/** Fat and lean both say their share and their kilos. */
export const MEASURES: Record<Measured, Measure> = {
  fat: { name: 'Body fat', unit: '%', main: (a) => a.fatPct, also: (a) => `${num(a.fatKg, 1)} kg`, delta: (a) => a.fatPct, moved: (was, now) => `${signed(now.fatPct - was.fatPct)}% · ${signed(now.fatKg - was.fatKg)} kg` },
  lean: { name: 'Lean mass', unit: '%', main: (a) => 100 - a.fatPct, also: (a) => `${num(a.leanKg, 1)} kg`, delta: (a) => a.leanKg, moved: (was, now) => `${signed(was.fatPct - now.fatPct)}% · ${signed(now.leanKg - was.leanKg)} kg` },
};
