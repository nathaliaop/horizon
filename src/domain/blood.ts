import type { DateKey } from './dates';

export interface Marker {
  id: string; name: string; unit: string; group: string;
  /** Outside these it is a misreading, not a result. */
  low: number; high: number;
  digits: number;
  /** Smaller moves than this, up or down, are what one test and the next differ by anyway. Rough, on purpose. */
  same: number;
  /** Other units laboratories print, and what to multiply by. */
  also: Readonly<Record<string, number>>;
}
const VITAMINS = 'Vitamins and minerals';
const COUNT = 'Blood count';
const SUGAR = 'Sugar';
const FATS = 'Cholesterol';
const HORMONES = 'Thyroid and hormones';
const ORGANS = 'Liver and kidneys';
const OTHER = 'Inflammation and muscle';
const m = <I extends string>(group: string, id: I, name: string, unit: string, low: number, high: number, digits: number, same = 0.15, also: Record<string, number> = {}) =>
  ({ id, name, unit, group, low, high, digits, same, also });
const THOUSANDS = { '/µL': 1, 'células/mm³': 1, '10³/µL': 1000, '10³/mm³': 1000, 'mil/mm³': 1000, 'mil/µL': 1000, 'K/µL': 1000, '10⁹/L': 1000 };
const CHOL = { 'mmol/L': 38.67 };

/** Every result horizon keeps, in the order it shows them. */
export const BLOOD = [
  m(VITAMINS, 'vitD', 'Vitamin D', 'ng/mL', 2, 250, 1, 0.15, { 'nmol/L': 0.4 }),
  m(VITAMINS, 'b12', 'Vitamin B12', 'pg/mL', 30, 5000, 0, 0.15, { 'pmol/L': 1.355 }),
  m(VITAMINS, 'ferritin', 'Ferritin', 'ng/mL', 1, 5000, 1),
  m(VITAMINS, 'iron', 'Iron', 'µg/dL', 5, 500, 0, 0.25),
  m(VITAMINS, 'ironSat', 'Transferrin saturation', '%', 1, 100, 1, 0.25),
  m(VITAMINS, 'tibc', 'Iron binding capacity', 'µg/dL', 100, 800, 0),
  m(VITAMINS, 'folate', 'Folic acid', 'ng/mL', 0.5, 100, 1, 0.15, { 'nmol/L': 0.441 }),
  m(VITAMINS, 'zinc', 'Zinc', 'µg/dL', 20, 400, 0),
  m(VITAMINS, 'magnesium', 'Magnesium', 'mg/dL', 0.5, 8, 1, 0.1),
  m(VITAMINS, 'calcium', 'Calcium', 'mg/dL', 5, 16, 1, 0.05),
  m(VITAMINS, 'sodium', 'Sodium', 'mmol/L', 100, 180, 0, 0.03),
  m(VITAMINS, 'potassium', 'Potassium', 'mmol/L', 1.5, 9, 1, 0.1),
  m(COUNT, 'hemoglobin', 'Hemoglobin', 'g/dL', 3, 25, 1, 0.07),
  m(COUNT, 'hematocrit', 'Hematocrit', '%', 10, 70, 1, 0.07),
  m(COUNT, 'redCells', 'Red cells', 'M/mm³', 1, 9, 2, 0.07, { 'milhões/mm³': 1, 'milhões/µL': 1, '10⁶/µL': 1, '10⁶/mm³': 1, 'M/µL': 1, '10¹²/L': 1, '/mm³': 1e-6, '/µL': 1e-6 }),
  m(COUNT, 'mcv', 'Red cell size (MCV)', 'fL', 50, 150, 1, 0.05, { 'µm³': 1 }),
  m(COUNT, 'mch', 'Hemoglobin per cell (MCH)', 'pg', 10, 50, 1, 0.05),
  m(COUNT, 'whiteCells', 'White cells', '/mm³', 500, 100_000, 0, 0.3, THOUSANDS),
  m(COUNT, 'platelets', 'Platelets', '/mm³', 5000, 2_000_000, 0, 0.2, THOUSANDS),
  m(SUGAR, 'glucose', 'Glucose', 'mg/dL', 20, 800, 0, 0.1, { 'mmol/L': 18.02 }),
  m(SUGAR, 'hba1c', 'HbA1c', '%', 3, 20, 1, 0.05),
  m(SUGAR, 'insulin', 'Insulin', 'µIU/mL', 0.2, 500, 1, 0.3),
  m(FATS, 'cholesterol', 'Total cholesterol', 'mg/dL', 50, 800, 0, 0.15, CHOL),
  m(FATS, 'ldl', 'LDL', 'mg/dL', 5, 600, 0, 0.15, CHOL),
  m(FATS, 'hdl', 'HDL', 'mg/dL', 5, 200, 0, 0.15, CHOL),
  m(FATS, 'nonHdl', 'Non-HDL', 'mg/dL', 10, 700, 0, 0.15, CHOL),
  m(FATS, 'vldl', 'VLDL', 'mg/dL', 2, 300, 0, 0.3, CHOL),
  m(FATS, 'triglycerides', 'Triglycerides', 'mg/dL', 15, 5000, 0, 0.3, { 'mmol/L': 88.57 }),
  m(HORMONES, 'tsh', 'TSH', 'µIU/mL', 0.005, 200, 2, 0.3),
  m(HORMONES, 't4Free', 'Free T4', 'ng/dL', 0.1, 10, 2, 0.15, { 'pmol/L': 0.0777 }),
  m(HORMONES, 't3', 'T3', 'ng/dL', 10, 800, 0, 0.15, { 'ng/mL': 100 }),
  m(HORMONES, 't3Free', 'Free T3', 'pg/mL', 0.5, 30, 2, 0.15, { 'ng/dL': 10 }),
  m(HORMONES, 'testosterone', 'Total testosterone', 'ng/dL', 1, 3000, 1, 0.3, { 'ng/mL': 100, 'nmol/L': 28.84 }),
  m(HORMONES, 'estradiol', 'Estradiol', 'pg/mL', 1, 10_000, 1, 0.3, { 'pmol/L': 0.2724 }),
  m(HORMONES, 'progesterone', 'Progesterone', 'ng/mL', 0.02, 400, 2, 0.3),
  m(HORMONES, 'fsh', 'FSH', 'mIU/mL', 0.1, 300, 1, 0.3, { 'IU/L': 1 }),
  m(HORMONES, 'lh', 'LH', 'mIU/mL', 0.1, 300, 1, 0.3, { 'IU/L': 1 }),
  m(HORMONES, 'prolactin', 'Prolactin', 'ng/mL', 0.5, 1000, 1, 0.3),
  m(HORMONES, 'cortisol', 'Cortisol', 'µg/dL', 0.2, 100, 1, 0.3),
  m(HORMONES, 'dheas', 'DHEA-S', 'µg/dL', 1, 1500, 0, 0.2),
  m(ORGANS, 'creatinine', 'Creatinine', 'mg/dL', 0.1, 20, 2, 0.15, { 'µmol/L': 0.0113 }),
  m(ORGANS, 'egfr', 'Kidney filtering (eGFR)', 'mL/min', 2, 200, 0, 0.15, { 'mL/min/1.73m²': 1, 'mL/min/1.73': 1 }),
  m(ORGANS, 'urea', 'Urea', 'mg/dL', 3, 400, 0, 0.2),
  m(ORGANS, 'uricAcid', 'Uric acid', 'mg/dL', 0.5, 20, 1),
  m(ORGANS, 'ast', 'AST', 'U/L', 2, 10_000, 0, 0.25),
  m(ORGANS, 'alt', 'ALT', 'U/L', 2, 10_000, 0, 0.25),
  m(ORGANS, 'ggt', 'Gamma-GT', 'U/L', 2, 5000, 0, 0.25),
  m(ORGANS, 'alkPhos', 'Alkaline phosphatase', 'U/L', 5, 3000, 0),
  m(ORGANS, 'bilirubin', 'Total bilirubin', 'mg/dL', 0.05, 40, 2, 0.3),
  m(ORGANS, 'albumin', 'Albumin', 'g/dL', 1, 7, 1, 0.07),
  m(OTHER, 'crp', 'C-reactive protein', 'mg/L', 0.01, 500, 2, 0.5, { 'mg/dL': 10 }),
  m(OTHER, 'esr', 'Sedimentation rate', 'mm/h', 1, 150, 0, 0.3, { 'mm': 1 }),
  m(OTHER, 'ck', 'Creatine kinase (CK)', 'U/L', 5, 100_000, 0, 0.5),
  m(OTHER, 'homocysteine', 'Homocysteine', 'µmol/L', 1, 200, 1),
] as const satisfies readonly Marker[];

export type BloodMarker = (typeof BLOOD)[number]['id'];
/** What the laboratory calls usual, as printed on its own report. One end can be open. */
export interface Range { from?: number; to?: number }
export type Ranges = Partial<Record<BloodMarker, Range>>;
/** One blood test. A marker the lab did not measure is left out. */
export type BloodTest = { date: DateKey; ranges?: Ranges } & Partial<Record<BloodMarker, number>>;
/** Always offered when typing by hand. */
export const FIRST_BLOOD: readonly BloodMarker[] = ['vitD', 'b12', 'ferritin'];

/** The same unit is written many ways: µIU/mL, uUI/mL, mIU/L. */
const plain = (unit: string): string => {
  const u = unit.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/μ/g, 'u').replace(/mcg/g, 'ug').replace(/,/g, '.').replace(/[\s^*x]/g, '').replace(/ui(?=\/)/, 'iu').replace(/^\//, '').replace(/^por/, '').replace(/^iu\/l$/, 'u/l');
  return ({ 'ug/l': 'ng/ml', 'ng/l': 'pg/ml', 'uiu/ml': 'miu/l', 'iu/l(miu/ml)': 'miu/ml', 'meq/l': 'mmol/l', 'u/ml': 'iu/ml' } as Record<string, string>)[u] ?? u;
};
const convert = (k: Marker, value: number, unit: string): number | undefined => {
  const by = !unit.trim() || plain(unit) === plain(k.unit) ? 1 : Object.entries(k.also).find(([u]) => plain(u) === plain(unit))?.[1];
  return by === undefined || !Number.isFinite(value) ? undefined : Number((value * by).toFixed(k.digits));
};
/** A printed result in the unit horizon keeps, or nothing when the unit is unknown or the number unbelievable. */
export const inUnit = (k: Marker, value: number, unit: string): number | undefined => {
  const n = convert(k, value, unit);
  return n !== undefined && n >= k.low && n <= k.high ? n : undefined;
};
/** The printed range in the same unit. A range that cannot be right is no range. */
export const rangeIn = (k: Marker, from: unknown, to: unknown, unit: string): Range | undefined => {
  const end = (v: unknown) => { const n = typeof v === 'number' ? convert(k, v, unit) : undefined; return n !== undefined && n > 0 && n <= k.high ? n : undefined; };
  const [a, b] = [end(from), end(to)];
  if ((a === undefined && b === undefined) || (a !== undefined && b !== undefined && a >= b)) return undefined;
  return { ...(a === undefined ? {} : { from: a }), ...(b === undefined ? {} : { to: b }) };
};

export interface BloodRow { id: BloodMarker; name: string; unit: string; group: string; same: number; digits: number; now: number; on: DateKey; before?: { value: number; on: DateKey }; /** Of the same test as the result, never of another one. */ range?: Range }
/** The newest result of each marker, next to the one before it. */
export const bloodRows = (tests: readonly BloodTest[]): BloodRow[] => BLOOD.flatMap((k): BloodRow[] => {
  const all = tests.flatMap((t) => { const value = t[k.id]; return value === undefined ? [] : [{ value, on: t.date, range: t.ranges?.[k.id] }]; });
  const [before, last] = all.length > 1 ? all.slice(-2) : [undefined, all[0]];
  return last ? [{ id: k.id, name: k.name, unit: k.unit, group: k.group, same: k.same, digits: k.digits, now: last.value, on: last.on, ...(last.range ? { range: last.range } : {}), ...(before ? { before: { value: before.value, on: before.on } } : {}) }] : [];
});
/** Which markers moved since the test before. Names only: whether it is good is for the doctor. */
export const bloodShift = (rows: readonly BloodRow[]): Record<'up' | 'down' | 'same', string[]> => {
  const out: Record<'up' | 'down' | 'same', string[]> = { up: [], down: [], same: [] };
  for (const r of rows) if (r.before) { const by = r.now / r.before.value - 1; out[Math.abs(by) < r.same ? 'same' : by > 0 ? 'up' : 'down'].push(r.name); }
  return out;
};
/** Where a result lies next to the range of its own laboratory. Nothing without a range. */
export const sideOf = ({ now, range }: Pick<BloodRow, 'now' | 'range'>): 'below' | 'in' | 'above' | undefined =>
  (!range ? undefined : range.from !== undefined && now < range.from ? 'below' : range.to !== undefined && now > range.to ? 'above' : 'in');
/** One or two of each kind: iron stores, vitamins, blood count, sugar, cholesterol, thyroid. */
const MAIN: readonly BloodMarker[] = ['ferritin', 'vitD', 'b12', 'hemoglobin', 'hba1c', 'ldl', 'tsh'];
export const bloodOutside = (rows: readonly BloodRow[]): BloodRow[] => rows.filter((r) => { const side = sideOf(r); return side === 'below' || side === 'above'; });
/** What to look at after those. Whatever is outside its range has a place of its own. */
export const bloodMain = (rows: readonly BloodRow[]): BloodRow[] => {
  const out = bloodOutside(rows);
  const main = MAIN.flatMap((id) => rows.find((r) => r.id === id && !out.includes(r)) ?? []);
  return main.length || out.length ? main : rows.slice(0, 5);
};
export interface BloodGroup { name: string; rows: BloodRow[]; /** How many came with a range, and how many of those are inside it. */ ranged: number; inside: number }
export const bloodGroups = (rows: readonly BloodRow[]): BloodGroup[] => [...new Set(rows.map((r) => r.group))].map((name) => {
  const mine = rows.filter((r) => r.group === name);
  const sides = mine.flatMap((r) => sideOf(r) ?? []);
  return { name, rows: mine, ranged: sides.length, inside: sides.filter((x) => x === 'in').length };
});
