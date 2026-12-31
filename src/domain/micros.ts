import { ALL_FOODS, SAVED_MEALS } from './catalog/foods';
import { addDays, type DateKey } from './dates';
import { entriesOf } from './nutrition';
import type { FoodEntry, HorizonState, Micros } from './types';

export type MicroId = keyof Micros;
/** What a day should add up to: the usual reference intakes of an adult under 50, the higher one for iron. */
export const MICRO_GOALS: Micros = { fibre: 25, calcium: 1000, iron: 18 };
const KNOWN: ReadonlyMap<string, Micros> = new Map([...ALL_FOODS, ...SAVED_MEALS].map((f) => [f.name, f.micros]));

/** Entries keep only their macros, so the rest is looked up by name. Null when nobody knows. */
export const microsOf = (f: Pick<FoodEntry, 'name' | 'grams' | 'micros'>): Micros | null => {
  const per100 = f.micros ?? KNOWN.get(f.name);
  const k = f.grams / 100;
  return per100 ? { fibre: per100.fibre * k, calcium: per100.calcium * k, iron: per100.iron * k } : null;
};
export interface MicroWeek { days: number; unknown: number; average: Micros; /** The foods that gave the most, best first. */ from: Record<MicroId, string[]> }
/** The seven days before today, since today is not over. Days without food are left out. */
export const microWeek = (s: HorizonState, today: DateKey): MicroWeek => {
  const days = Array.from({ length: 7 }, (_, i) => s.days[addDays(today, -1 - i)]).flatMap((d) => { const eaten = d ? entriesOf(d) : []; return eaten.length ? [eaten] : []; });
  const by = new Map<string, Micros>();
  let unknown = 0;
  for (const f of days.flat()) {
    const m = microsOf(f);
    if (!m) { unknown += 1; continue; }
    const sum = by.get(f.name) ?? { fibre: 0, calcium: 0, iron: 0 };
    by.set(f.name, { fibre: sum.fibre + m.fibre, calcium: sum.calcium + m.calcium, iron: sum.iron + m.iron });
  }
  const average = (id: MicroId) => (days.length ? [...by.values()].reduce((n, m) => n + m[id], 0) / days.length : 0);
  const from = (id: MicroId) => [...by].filter(([, m]) => m[id] > 0).sort((a, b) => b[1][id] - a[1][id]).slice(0, 2).map(([name]) => name);
  return { days: days.length, unknown, average: { fibre: average('fibre'), calcium: average('calcium'), iron: average('iron') }, from: { fibre: from('fibre'), calcium: from('calcium'), iron: from('iron') } };
};
