import { expect, test } from 'vitest';
import { BLOOD, bloodGroups, bloodMain, bloodOutside, bloodRows, inUnit, rangeIn, sideOf } from '@/domain/blood';
import { readingsOf } from '@/domain/body';
import { asAssessment, readFiles, readReports, readTests } from '@/ports/reports';
import { estimateMeal, readItems } from '@/ports/meals';

test('an AI answer is checked before it reaches the diary', () => {
  expect(readItems({ items: [{ name: ' Rice ', grams: 150, kcal: -4, protein: 'x', carbs: 1e9, fat: 1, sugar: 0 }, null, { name: '' }] }))
    .toEqual([{ name: 'Rice', grams: 150, source: 'AI', kcal: 0, protein: 0, carbs: 800, fat: 1, sugar: 0 }]);
  expect(readItems('nonsense')).toEqual([]);
});
test('without an AI, the food table answers', async () => {
  const got = await estimateMeal('2 ovo cozido', null, true);
  expect(got.by).toBe('table');
  expect(got.items).toHaveLength(1);
});
test('a body report is checked before it fills anything', () => {
  const raw = { reports: [
    { date: '2026-12-10', method: 'BIA', weightKg: 68.44, fatPct: 27.1, muscleKg: 26.2 }, { date: '2026-02-30', method: 'Skinfold', weightKg: 900, fatPct: 25, muscleKg: 26 },
    { date: '2025-06-01', method: 'Skinfold', weightKg: null, fatPct: 28, muscleKg: null }, { method: 'BIA', fatPct: null }, { method: 'Tape', fatPct: 20 }, null] };
  const got = readReports(raw, '2026-12-25');
  expect(got).toEqual([
    { date: '2025-06-01', method: 'Skinfold', fatPct: 28 }, { date: '2026-12-10', method: 'BIA', fatPct: 27.1, weightKg: 68.4, muscleKg: 26.2 }, { date: null, method: 'Skinfold', fatPct: 25 }]);
  expect(asAssessment(got[0]!, 70)).toEqual({ method: 'Skinfold', weightKg: 70, fatPct: 28 });
  expect(readReports('nonsense', '2026-12-25')).toEqual([]);
});
test('a report keeps its folds and scale numbers, and only the believable ones', () => {
  const [r] = readReports({ reports: [{ date: null, method: 'BIA', fatPct: 28, readings: [{ name: 'Body water', value: 52.14 }, { name: 'Visceral fat', value: 900 }, { name: 'Height', value: 165 }, null] }] }, '2026-12-25');
  expect(r?.more).toEqual({ 'Body water': 52.1 });
  expect(readingsOf([{ more: { Waist: 72 } }, {}, asAssessment({ ...r!, more: { Waist: 70.5 } }, 60)])).toMatchObject([{ name: 'Waist', value: 70.5, before: 72, unit: ' cm' }]);
});
test('without Claude the files are not read, and it says so', async () => expect(await readFiles([], '2026-12-25')).toEqual({ ok: false, why: 'no-ai' }));
test('a blood test keeps every result it knows, in one unit, and names what it leaves out', () => {
  const r = (id: string, value: unknown, unit = '') => ({ id, value, unit });
  expect(readTests({ tests: [
    { date: '2026-12-01', results: [r('vitD', 77.5, 'nmol/L'), r('b12', 9e6, 'pg/mL'), r('tsh', 2.345, 'µUI/mL'), r('platelets', 262, 'mil/mm³'), r('redCells', 4_500_000, '/mm³'), r('creatinine', 0.78, 'mg/dL'), r('ferritin', 35, 'µg/L'), r('glucose', 90, 'bananas'), r('nonsense', 3)], others: ['Lipase 30'] },
    { date: '2027-01-01', results: [r('b12', 400), r('ferritin', 'x')], others: [] }, { date: null, results: [], others: [] }, null] }, '2026-12-25'))
    .toEqual([{ date: '2026-12-01', vitD: 31, tsh: 2.35, platelets: 262_000, redCells: 4.5, creatinine: 0.78, ferritin: 35, others: ['Lipase 30', 'Vitamin B12 9000000 pg/mL', 'Glucose 90 bananas'] }, { date: null, b12: 400 }]);
  expect(readTests('nonsense', '2026-12-25')).toEqual([]);
});
test('the ways laboratories write a unit', () => {
  const at = (id: string, value: number, unit: string) => inUnit(BLOOD.find((k) => k.id === id)!, value, unit);
  for (const unit of ['uUI/mL', 'µIU/mL', 'μUI/ml', 'mUI/L', 'mIU/L']) expect(at('tsh', 2, unit)).toBe(2);
  for (const unit of ['U/L', 'UI/L']) expect(at('ast', 20, unit)).toBe(20);
  for (const unit of ['mUI/mL', 'UI/L']) expect(at('fsh', 6, unit)).toBe(6);
  for (const unit of ['10^3/uL', 'x10³/mm³', 'mil/mm3', 'K/µL']) expect(at('whiteCells', 6.1, unit)).toBe(6100);
  expect([at('sodium', 140, 'mEq/L'), at('b12', 400, 'ng/L'), at('iron', 70, 'mcg/dL'), at('whiteCells', 6100, 'células/mm³'), at('egfr', 95, 'mL/min/1,73 m²')]).toEqual([140, 400, 70, 6100, 95]);
});

test('the range of the laboratory comes along in the same unit, and an unlikely one stays out', () => {
  const one = (id: string, value: number, unit: string, low: unknown, high: unknown) => ({ id, value, unit, low, high });
  const [got] = readTests({ tests: [{ date: '2026-12-01', results: [one('platelets', 262, 'mil/mm³', 150, 400), one('hdl', 58, 'mg/dL', 40, null), one('ldl', 140, 'mg/dL', null, 130), one('tsh', 2, 'µUI/mL', 4, 0.4), one('zinc', 90, '', null, null)], others: [] }] }, '2026-12-25');
  expect(got?.ranges).toEqual({ platelets: { from: 150_000, to: 400_000 }, hdl: { from: 40 }, ldl: { to: 130 } });
  expect(rangeIn(BLOOD[0], 'x', 0, 'ng/mL')).toBeUndefined();
  const rows = bloodRows([{ date: '2026-06-01', zinc: 80, ranges: { zinc: { from: 70 } } }, { ...got!, date: '2026-12-01' }]);
  expect(Object.fromEntries(rows.map((r) => [r.id, sideOf(r)]))).toEqual({ platelets: 'in', hdl: 'in', ldl: 'above', tsh: undefined, zinc: undefined });
  expect(bloodGroups(rows).map((g) => [g.name, g.rows.length, g.ranged, g.inside])).toEqual([['Vitamins and minerals', 1, 0, 0], ['Blood count', 1, 1, 1], ['Cholesterol', 2, 2, 1], ['Thyroid and hormones', 1, 0, 0]]);
  // What is outside has a place of its own, and is not said twice.
  expect(bloodOutside(rows).map((r) => r.id)).toEqual(['ldl']);
  expect(bloodMain(rows).map((r) => r.id)).toEqual(['tsh']);
});
