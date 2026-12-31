import { afterEach, describe, expect, test } from 'vitest';
import { FOODS, SAVED_MEALS } from '@/domain/catalog/foods';
import { ELIXIRS } from '@/domain/catalog/meds';
import { hardText, PLAN_SLOTS, PLAYS, roundsText, RUN_PLAN } from '@/domain/catalog/running';
import { HOW_TO } from '@/domain/catalog/howto';
import { MOBILITY, STRETCHES, SPLITS } from '@/domain/catalog/workouts';
import { READINGS } from '@/domain/body';
import { dayName, dayShort, duration, monthDay, monthDayLong } from '@/domain/dates';
import { deedsOf } from '@/domain/game/deeds';
import { nextStep } from '@/domain/game/guide';
import { journeyOf } from '@/domain/game/journey';
import { LANDMARKS } from '@/domain/game/landmarks';
import { SKILLS } from '@/domain/game/skills';
import { REGIONS } from '@/domain/game/trail';
import { sampleState } from '@/domain/sample';
import { BODY_NOTES, MEALS } from '@/domain/types';
import { langFor, loose, num, say, setLang, t } from '@/i18n';
import { pt } from '@/i18n/pt';
import { ptData } from '@/i18n/pt-data';

const D0 = '2026-12-25';
afterEach(() => setLang('en'));
const holes = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

describe('dictionary', () => {
  test('every sentence keeps its blanks', () => {
    for (const [en, br] of Object.entries(pt)) expect(holes(br), en).toEqual(holes(en));
  });
  test('nothing is left empty', () => {
    for (const [en, br] of Object.entries({ ...pt, ...ptData })) expect(br.trim(), en).not.toBe('');
  });
  test('every name in the catalogue is translated', () => {
    const known = new Set([...Object.keys(pt), ...Object.keys(ptData)]);
    const names = [
      ...LANDMARKS.map((l) => l.fact), ...FOODS.map((f) => f.name), ...SAVED_MEALS.flatMap((m) => [m.name, m.detail]), ...sampleState(D0).meds.flatMap((m) => [m.name, m.elixir]), ...ELIXIRS.map((x) => x),
      ...RUN_PLAN.map((w) => w.phase), ...PLAN_SLOTS.flatMap((s) => [s.day, s.title, s.activity]), ...PLAYS, ...[...MOBILITY, ...STRETCHES].flatMap((m) => [m.name, m.dose]),
      ...SPLITS.flatMap((s) => [s.name, s.short, s.focus, ...s.exercises.map((e) => e.name)]), ...READINGS.map((r) => r.name), ...MEALS,
      ...Object.values(HOW_TO).flatMap((h) => [...h.main, ...h.also, ...h.cues, ...h.fix, ...h.setup.flatMap((p) => [p.name, p.how])]), ...BODY_NOTES,
      ...SKILLS.flatMap((s) => [s.name, s.habit, s.pillar, ...s.feeds]), ...REGIONS.map((r) => r.name),
    ];
    expect(names.filter((n) => !known.has(n))).toEqual([]);
    expect(LANDMARKS.filter((l) => /^(a|the) /.test(l.name) && !known.has(l.name))).toEqual([]);
  });
});
test('the device decides until a language is picked', () => {
  expect(langFor('auto', 'pt-BR')).toBe('pt');
  expect(langFor('auto', 'fr')).toBe('en');
  expect(langFor('en', 'pt-BR')).toBe('en');
});
test('numbers, dates and hours', () => {
  expect([num(2471), num(67.94, 1), loose(2.5), duration(458), monthDay(D0), monthDayLong(D0), dayName(D0), dayShort(D0)])
    .toEqual(['2,471', '67.9', '2.5', '7h 38m', 'Dec 25', 'December 25', 'Friday', 'Fri']);
  setLang('pt');
  expect([num(2471), num(67.94, 1), loose(2.5), duration(458), monthDay(D0), monthDayLong(D0), dayName(D0), dayShort(D0)])
    .toEqual(['2.471', '67,9', '2,5', '7h38', '25 dez', '25 de dezembro', 'Sexta-feira', 'Sex']);
});
test('a word can have a second meaning, and her own names stay as typed', () => {
  expect(t('Easy|effort')).toBe('Easy');
  setLang('pt');
  expect([say('Good'), say('Good', 'joints'), say('Vitamina da vó'), t('{n} of {m}', { n: 1, m: 3 })]).toEqual(['Bom', 'bem', 'Vitamina da vó', '1 de 3']);
  expect(roundsText(RUN_PLAN[0])).toBe('6 × (30 s de trote / 2 min andando)');
  expect(hardText(RUN_PLAN[0])).toBe('4 × (2 min forte / 2 min leve)');
});
test('the climb is worth the same in both languages', () => {
  const s = sampleState(D0);
  const en = journeyOf(s, D0);
  setLang('pt');
  const br = journeyOf(s, D0);
  expect(br.altitude).toBe(en.altitude);
  expect(br.moments.map((m) => m.id)).toEqual(en.moments.map((m) => m.id));
  expect(nextStep(br)?.title).toBe('1 dia até Bariloche');
  expect(deedsOf(s, D0, false).map((d) => d.label)).toContain('3 refeições anotadas');
});
