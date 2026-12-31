import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { say, setLang, t, type Key } from '../src/i18n';
import { pt } from '../src/i18n/pt';
import { ptData } from '../src/i18n/pt-data';

export interface Setup { lang: 'pt' | 'en'; mode: 'light' | 'dark' }
/** The app with nothing logged. The other address, the demo, starts with sample days. */
export const REAL = 'http://localhost:4182/';
export const NOW = new Date('2026-12-16T12:00:00-03:00');
/** Any picture, to open the assessment form with. */
export const PICTURE = { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') };
export const ROUTES = ['today', 'history', 'nutrition', 'strength', 'stability', 'running', 'body', 'blood', 'photos', 'climb', 'sheet', 'about', 'setup'] as const;

const wordsIn = (s: string) => s.toLowerCase().match(/\p{L}{3,}/gu) ?? [];
const all = { ...ptData, ...pt } as Record<string, string>;
const bag = (list: string[]) => new Set(list.flatMap(wordsIn));
const english = bag(Object.keys(all).map((k) => k.replace(/\|.*/, '').replace(/\{\w+\}/g, '')));
const portuguese = bag(Object.values(all).map((v) => v.replace(/\{\w+\}/g, '')));
// Names of the app, of the two language buttons and of places are the same in both.
const SHARED = bag(['horizon', 'Português English', 'Fitz Roy Perito Moreno Ushuaia Chaltén Bariloche Itambé Restaurar', 'Pico da Neblina Pedra Gávea Corcovado Chapada Diamantina', 'Mar', 'Lagoa Santa', 'Cortina', 'AARP Answers', 'Ago Set Out']);
/** Words that only exist in the other language, anywhere a person or a screen reader would meet them. */
export const foreignWords = (texts: string[], lang: Setup['lang']): string[] => {
  const [own, other] = lang === 'pt' ? [portuguese, english] : [english, portuguese];
  return texts.filter((s) => wordsIn(s).some((w) => other.has(w) && !own.has(w) && !SHARED.has(w)));
};
const readAll = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const root = [...document.querySelectorAll('dialog')].at(-1) ?? document.body;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (walk.currentNode.parentElement?.closest('script,style,noscript,textarea') == null) out.push(walk.currentNode.textContent ?? '');
  for (const el of root.querySelectorAll('[aria-label],[placeholder],[title],[alt]')) for (const a of ['aria-label', 'placeholder', 'title', 'alt']) out.push(el.getAttribute(a) ?? '');
  return out.filter((s) => s.trim());
});
/** Nothing wider than the screen, and no words cut off inside a tile or a button. */
const spills = (page: Page) => page.evaluate(() => {
  const bad = [...document.querySelectorAll('.tile>.in,.btn,.seg button,.pick,.chip,.way,.nowrap,.nav button,h1,h2')]
    .filter((e) => getComputedStyle(e).display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || (e.matches('.tile>.in,.btn,.pick,.way') && e.scrollHeight > e.clientHeight + 1)))
    .map((e) => `${e.className}: ${(e.textContent ?? '').slice(0, 50)}`);
  // A decimal comma inside a drawing breaks it, so numbers in shapes must never be written for people.
  for (const e of document.querySelectorAll('svg path')) if (/\d,\d/.test(e.getAttribute('d') ?? '')) bad.push(`broken drawing: ${e.getAttribute('d')?.slice(0, 40)}`);
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`page is ${document.documentElement.scrollWidth} wide`);
  return bad;
});

export class App {
  constructor(readonly page: Page, readonly lang: Setup['lang']) {}
  readonly t = (key: Key, vars?: Record<string, string | number>) => t(key, vars);
  readonly say = (text: string, context?: string) => say(text, context);
  /** The popup when one is open, and the screen otherwise. */
  async top(): Promise<Locator> { const d = this.page.locator('dialog'); return (await d.count()) ? d.last() : this.page.locator('.app'); }
  async tap(name: string | RegExp) { await (await this.top()).getByRole('button', { name, exact: true }).first().click(); }
  /** Goes to a day in the app's own calendar the way a person does: the name on top, the year, the month, the day. */
  async pickDay(date: string, which = 0) {
    const field = this.page.locator('.date-field').nth(which);
    await field.locator('.date-btn').click();
    while (await field.locator('button.month-name').count()) await field.locator('.month-name').click();
    const year = Number(date.slice(0, 4));
    const first = async () => Number(await field.locator('[data-year]').first().getAttribute('data-year'));
    while (year < await first()) await field.getByRole('button', { name: t('Years before') }).click();
    while (year > await first() + 11) await field.getByRole('button', { name: t('Years after') }).click();
    await field.locator(`[data-year="${year}"]`).click();
    await field.locator(`[data-month="${date.slice(0, 7)}"]`).click();
    await field.locator(`[data-day="${date}"]`).click();
    await expect(field.locator('.date-btn')).toHaveAttribute('data-date', date);
  }
  /** The plus of a meal, then the way to add. */
  async add(way: 'Search' | 'Barcode' | 'Saved' | 'AI Meal', meal = 'Lunch') { await this.tap(t('Add to {meal}', { meal: say(meal).toLowerCase() })); await this.tap(say(way)); }
  /** Taps a tile by the words on it, or by its spoken name. */
  async tile(text: string) { const m = this.page.locator('main'); const named = m.getByRole('button', { name: text, exact: true }); if (await named.count()) await named.first().click({ position: { x: 24, y: 24 } }); else await m.locator('button.tile', { hasText: text }).first().click(); }
  async tab(name: 'Today' | 'Nutrition' | 'Train' | 'Body' | 'Summit') { await this.page.getByRole('navigation').getByRole('button', { name: say(name), exact: true }).click(); }
  async open(route: (typeof ROUTES)[number], base = '') { await this.page.goto(`${base}#${route}`); await expect(this.page.locator('h1')).toBeVisible(); }
  /** A new med, for every day, from Settings. Ends on Today. */
  async addMed(name: string, base = REAL) { await this.open('setup', base); await this.tap(t('+ Add med')); await this.page.getByLabel(t('Name'), { exact: true }).fill(name); await this.tap(t('Add')); await this.tab('Today'); }
  async altitude() { return Number(await this.page.locator('[data-altitude]').getAttribute('data-altitude')); }
  async looksRight(where: string) {
    expect.soft(foreignWords(await readAll(this.page), this.lang), `${where}: words in the wrong language`).toEqual([]);
    expect.soft(await spills(this.page), `${where}: text that does not fit`).toEqual([]);
  }
}
export const test = base.extend<Setup & { app: App }>({
  lang: ['pt', { option: true }],
  mode: ['light', { option: true }],
  app: async ({ page, lang }, use) => {
    setLang(lang);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
    await page.clock.install({ time: NOW });
    await use(new App(page, lang));
    expect(errors, 'errors in the console').toEqual([]);
  },
});
export { expect };
