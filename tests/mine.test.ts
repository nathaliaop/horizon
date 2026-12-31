import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';
import { mine as fromServer, mineIs } from '../api/_mine';
import { MINE } from './owner';
import * as act from '@/domain/actions';
import { bmiTrend, goalDate, goalProgress, plannedDate } from '@/domain/body';
import { freshState } from '@/domain/defaults';
import { CAST } from '@/domain/game/cast';
import { journeyOf } from '@/domain/game/journey';
import { canKeep } from '@/domain/keep';
import { getMine, setMine, type Mine } from '@/domain/mine';
import { say, setLang } from '@/i18n';
import { ptData } from '@/i18n/pt-data';

const D0 = '2026-12-25';
const mine: Mine = MINE;
afterEach(() => { setMine(null); setLang('en'); vi.unstubAllEnvs(); });
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));

test('nothing that is only hers is in the code everyone downloads', () => {
  const secrets = [mine.race, ...Object.values(mine.names), ...Object.values(mine.care), mine.why!.lead, ...mine.why!.parts.map((p) => p.text), ...Object.values(mine.words)];
  const app = [...files('src'), ...files('public').filter((f) => /\.(js|html|json|webmanifest)$/.test(f))].map((f) => [f, readFileSync(f, 'utf8')] as const);
  for (const s of secrets) for (const [f, text] of app) expect(new RegExp(`(?<!\\p{L})${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'iu').test(text), `${s} in ${f}`).toBe(false);
});
test('what is hers comes from the server only, and a missing or broken one is nobody', () => {
  vi.stubEnv('ADMIN_JSON', JSON.stringify(MINE));
  expect(fromServer()).toEqual(MINE);
  for (const wrong of ['', '{']) { vi.stubEnv('ADMIN_JSON', wrong); expect(fromServer()).toBeNull(); setMine(fromServer()); expect(getMine().names).toEqual({}); expect(mineIs()).toBe(wrong ? 'unreadable' : 'missing'); }
});
test('the variable is read however it was pasted', () => {
  const text = JSON.stringify(MINE);
  for (const way of [`'${text}'`, `ADMIN_JSON=${text}`, `${text}\n`, JSON.stringify(MINE, null, 2), JSON.stringify(text), text.replace(/ /, '\n')]) {
    vi.stubEnv('ADMIN_JSON', way);
    expect(fromServer()).toEqual(MINE);
    expect(mineIs()).toBe('ok');
  }
  vi.unstubAllEnvs();
  vi.stubEnv('admin_json', text);
  expect(fromServer()).toEqual(MINE);
});
test('her names take the place of the ones in the story, in both languages', () => {
  const line = 'Ask Jack about Daniel';
  expect([say(line), say('Tom')]).toEqual([line, 'Tom']);
  setLang('pt');
  expect([say(line), say('Tom')]).toEqual(['Perguntar ao Lucas sobre Bruno', 'Marcos']);
  expect(Object.keys(mine.names).sort()).toEqual([...CAST.flatMap((m) => [m.name, say(m.name)]), 'Lagoa Santa'].sort());
  setMine(JSON.parse(JSON.stringify(mine)));
  expect([say(line), say('Tom')]).toEqual(['Perguntar ao Oliver sobre Simon', 'Edgar']);
  setLang('en');
  expect([say(line), say('Tom')]).toEqual(['Ask Oliver about Simon', 'Edgar']);
  // Whatever is left of the invented names, in any line of the story, is gone.
  const invented = new RegExp(`\\b(${Object.keys(mine.names).join('|')})\\b`);
  for (const lang of ['en', 'pt'] as const) { setLang(lang); expect(Object.keys({ ...ptData }).map((k) => say(k)).filter((x) => invented.test(x))).toEqual([]); }
  // A place that shares a name with someone keeps it.
  expect(say('San Pedro')).toBe('San Pedro');
  // The race and its stop on the map are theirs too.
  expect([say('Lagoa Santa'), getMine().race]).toEqual(['Old Harbour', 'Harbour Run']);
  // What they typed themselves stays as typed.
  expect(say('Bolo do Jack')).toBe('Bolo do Jack');
  setMine('broken');
  expect(getMine().why).toBeNull();
});
test('every text of hers has its Portuguese', () => {
  const { why, care } = mine;
  const all = [...Object.values(care), why!.title, why!.lead, why!.tip.name, why!.tip.text, ...why!.parts.flatMap((p) => [p.name, p.text])];
  expect(all.filter((x) => !mine.words[x])).toEqual([]);
});
test('a guest without height, goal or meds has no invented numbers', () => {
  let s = freshState(D0);
  expect([s.meds, s.profile.heightCm, s.profile.goalKg, s.targets.kcal]).toEqual([[], 0, 0, 2000]);
  s = act.logWeight(80)(s, { today: D0, now: 0 });
  const points = [{ date: '2026-12-01', kg: 82, avg: 82 }, { date: D0, kg: 80, avg: 80 }];
  expect([bmiTrend(points, 0), goalDate(points, 0, D0), plannedDate(points, 0, 2, D0), goalProgress(points, 82, 0), canKeep(s)]).toEqual([[], null, null, 0, false]);
  // The care stop asks for two meds only from those who take any.
  s = act.toggleCare('morning')(s, { today: D0, now: 0 });
  expect(journeyOf(s, D0).days[D0]?.facts.careDay).toBe(true);
  s = act.addMed({ name: 'A', days: [0, 1, 2, 3, 4, 5, 6], time: '08:00', elixir: 'E', skill: 'vigor', remind: true })(s, { today: D0, now: 0 });
  expect(journeyOf(s, D0).days[D0]?.facts.careDay).toBe(false);
});
