import type { Page } from '@playwright/test';
import { expect, REAL, test } from './kit';

const claude = (page: Page, reports: unknown[]) => page.addInitScript((list) => {
  const w = window as unknown as { claude: unknown; sent: unknown };
  const sample = { limits: async () => ({ images: true }), json: async (input: string, o: { images?: Blob[] }) => { w.sent = { input, images: o.images?.length ?? 0 }; return { reports: list }; } };
  w.claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
}, reports);
/** Claude answers only when `answer()` is called on the page. */
const slowly = (page: Page, reports: unknown[]) => page.addInitScript((list) => {
  const w = window as unknown as { claude: unknown; answer: () => void };
  const all: ((x: unknown) => void)[] = [];
  const sample = { limits: async () => ({ images: true }), json: () => new Promise((ok) => { all.push(ok); w.answer = () => { for (const one of all.splice(0)) one({ reports: list }); }; }) };
  w.claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
}, reports);
const sent = (page: Page) => page.evaluate(() => (window as unknown as { sent: { input: string; images: number } }).sent);
const files = async (page: Page) => {
  const p = await page.context().newPage();
  await p.setContent('<h1>Bioimpedancia</h1><p>Peso 66,4 kg</p><p>Gordura 24,3 %</p>');
  const pdf = { name: 'laudo.pdf', mimeType: 'application/pdf', buffer: await p.pdf() };
  const shot = { name: 'tela.png', mimeType: 'image/png', buffer: await p.screenshot() };
  await p.close();
  return { pdf, shot };
};
test('a PDF fills the assessment, on the day it was taken', async ({ page, app }) => {
  const { pdf } = await files(page);
  await claude(page, [{ date: '2026-01-15', method: 'BIA', weightKg: 66.4, fatPct: 24.3, muscleKg: 27.5 }]);
  await app.open('body', REAL);
  await page.locator('main input[type=file]').first().setInputFiles(pdf);
  await expect(page.getByText(app.t('Filled in from your file. Check the numbers, then save.'))).toBeVisible();
  const got = await sent(page);
  expect(got.images).toBe(1);
  expect(got.input).toContain('66,4');
  await expect(page.locator('.date-btn')).toHaveAttribute('data-date', '2026-01-15');
  await app.tap(app.t('Save assessment'));
  await page.getByRole('group', { name: app.t('Method') }).getByRole('button').nth(1).click();
  await expect(page.locator('.trend .measures .line').filter({ hasText: app.t('Body fat') })).toContainText(app.lang === 'pt' ? '24,3' : '24.3');
});
test('several screenshots become several assessments', async ({ page, app }) => {
  const { shot } = await files(page);
  await claude(page, [{ date: '2026-11-20', method: 'BIA', weightKg: 70, fatPct: 28 }, { date: '2026-12-10', method: 'BIA', weightKg: 69, fatPct: 27 }]);
  await app.open('body', REAL);
  await page.locator('main input[type=file]').first().setInputFiles([shot, { ...shot, name: 'b.png' }]);
  await expect(page.locator('dialog').getByRole('button', { name: app.t('Save all {n}', { n: 2 }) })).toBeVisible();
  await expect(page.locator('dialog').getByRole('button', { name: app.t('Save assessment') })).toHaveCount(0);
  await app.tap(app.t('Save all {n}', { n: 2 }));
  expect((await sent(page)).images).toBe(2);
  await page.getByRole('group', { name: app.t('Method') }).getByRole('button').nth(1).click();
  await expect(page.locator('.trend .measures .line').filter({ hasText: app.t('Body fat') })).toContainText('27');
  await expect(page.locator('.trend .measures .line').filter({ hasText: app.t('Body fat') }).locator('.change')).toHaveText(/^−\d/);
});
test('without Claude it says so, and the form still works', async ({ page, app }) => {
  const { shot } = await files(page);
  await app.open('body', REAL);
  await page.locator('main input[type=file]').first().setInputFiles(shot);
  await expect(page.getByText(app.t('Claude is needed to read files, and it did not answer here. You can type the numbers below.'))).toBeVisible();
  // Nothing is made up, so there is nothing to save until it is typed.
  const save = page.getByRole('button', { name: app.t('Save assessment') });
  await expect(save).toBeDisabled();
  await app.looksRight('an empty assessment');
  await page.locator('dialog').getByLabel(app.t('Weight')).fill('93,2');
  await expect(save).toBeDisabled();
  await page.locator('dialog').getByLabel(app.t('Body fat')).fill('37.6');
  await app.looksRight('a typed assessment');
  await save.click();
  await page.getByRole('group', { name: app.t('Method') }).getByRole('button').first().click();
  await expect(page.locator('.trend .measures .line').filter({ hasText: app.t('Body fat') })).toContainText(app.lang === 'pt' ? '37,6' : '37.6');
});
test('nothing can be saved while the files are being read, and the pages past the limit are mentioned', async ({ page, app }) => {
  const { shot } = await files(page);
  await slowly(page, [{ date: '2026-12-10', method: 'BIA', weightKg: 69, fatPct: 27 }]);
  await app.open('body', REAL);
  await page.locator('main input[type=file]').first().setInputFiles(Array.from({ length: 41 }, (_, i) => ({ ...shot, name: `${i}.png` })));
  const popup = page.locator('dialog');
  await expect(popup).toContainText(app.t('Reading your files…'));
  await expect(popup.getByRole('button', { name: app.t('Save assessment') })).toHaveCount(0);
  await app.looksRight('reading');
  const ready = () => page.evaluate(() => 'answer' in window);
  await expect.poll(ready).toBe(true);
  await expect.poll(async () => { await page.evaluate(() => (window as unknown as { answer: () => void }).answer()); return popup.getByRole('button', { name: app.t('Save assessment') }).count(); }).toBe(1);
  await expect(popup.getByRole('button', { name: app.t('Save assessment') })).toBeVisible();
  await expect(popup).toContainText(app.t('Only the first {n} pages were read. Save these, then upload the rest.', { n: 40 }));
});
test('one file that fails does not take the others with it, and it is named', async ({ page, app }) => {
  const { pdf, shot } = await files(page);
  await page.addInitScript(() => {
    const sample = { limits: async () => ({ images: true }), json: async (input: string) => { if (input.includes('66,4')) throw new Error('down'); return { reports: [{ date: '2026-12-10', method: 'BIA', weightKg: 69, fatPct: 27 }] }; } };
    (window as unknown as { claude: unknown }).claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
  });
  await app.open('body', REAL);
  await page.locator('main input[type=file]').first().setInputFiles([pdf, shot]);
  const popup = page.locator('dialog');
  await expect(popup).toContainText(app.t('Not read: {x}. Save these, then upload the rest.', { x: 'laudo.pdf' }));
  await expect(popup.getByRole('button', { name: app.t('Save assessment') })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('main input[type=file]').first().setInputFiles(pdf);
  await expect(popup).toContainText(app.t('Claude did not answer this time. Try again in a minute, or type the numbers below.'));
  await app.looksRight('no answer');
});
const lab = (page: Page, tests: unknown[][]) => page.addInitScript((list) => {
  const w = window as unknown as { claude: unknown; asked: string[] };
  w.asked = [];
  const sample = { limits: async () => ({ images: true }), json: async (input: string) => { w.asked.push(input); return { tests: list[/page 9\b/.test(input) ? 1 : 0] }; } };
  w.claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
}, tests);
test('a laboratory PDF fills the blood test, and the older results in it come along', async ({ page, app }) => {
  const { pdf } = await files(page);
  const at = (date: string, vitD: number, b12: number) => ({ date, results: [{ id: 'vitD', value: vitD, unit: 'ng/mL' }, { id: 'b12', value: b12, unit: 'pg/mL' }], others: [] });
  await lab(page, [[at('2026-12-01', 31, 420), at('2026-06-01', 22, 400)]]);
  await app.open('blood', REAL);
  const card = page.locator('.card').filter({ has: page.getByRole('heading', { name: app.t('Blood test') }) });
  await card.locator('input[type=file]').setInputFiles(pdf);
  await expect(page.locator('dialog')).toContainText(app.t('{n} blood tests', { n: 2 }));
  await app.looksRight('two blood tests');
  await app.tap(app.t('Save all {n}', { n: 2 }));
  await expect(card).toContainText('31 ng/mL');
  await expect(card).toContainText(app.t('About the same: {x}.', { x: app.say('Vitamin B12') }));
});
test('a long laboratory PDF is read to the end, and the last pages take the date of the first', async ({ page, app }) => {
  const p = await page.context().newPage();
  await p.setContent(Array.from({ length: 12 }, (_, i) => `<p style="break-after:page">page ${i + 1}</p>`).join(''));
  const pdf = { name: 'exame.pdf', mimeType: 'application/pdf', buffer: await p.pdf() };
  await p.close();
  await lab(page, [[{ date: '2026-12-01', results: [{ id: 'platelets', value: 262, unit: 'mil/mm³', low: 150, high: 400 }, { id: 'glucose', value: 108, unit: 'mg/dL', low: null, high: 99 }], others: [] }],
    [{ date: null, results: [{ id: 'vitD', value: 31, unit: 'ng/mL' }, { id: 'tsh', value: 2.18, unit: 'µUI/mL' }], others: ['Lipase'] }]]);
  await app.open('blood', REAL);
  const card = page.locator('.card').filter({ has: page.getByRole('heading', { name: app.t('Blood test') }) });
  await card.locator('input[type=file]').setInputFiles(pdf);
  const popup = page.locator('dialog');
  await expect(popup).toContainText(app.t('Also there, but not kept here: {x}.', { x: 'Lipase' }));
  expect(await page.evaluate(() => (window as unknown as { asked: string[] }).asked.length)).toBe(2);
  await expect(page.locator('.date-btn')).toHaveAttribute('data-date', '2026-12-01');
  await expect(popup.getByLabel(app.say('Vitamin D'))).toHaveValue('31');
  await expect(popup.getByLabel(app.say('Platelets'))).toHaveValue('262000');
  await app.tap(app.t('Save'));
  await expect(card.locator('.blood-out')).toContainText(app.t('Above your lab’s range'));
  // One test only: its date is on top of the card, not under every result.
  await expect(card.locator('.blood-line', { hasText: 'TSH' }).locator('.muted')).toHaveCount(0);
  // The ranges of the laboratory stay with the numbers, also when one is put right by hand.
  await expect(card).toContainText(app.t('{n} of {m} outside your lab’s range', { n: 1, m: 2 }));
  await card.getByRole('button', { name: app.t('Edit blood test') }).click();
  await popup.getByLabel(app.say('Glucose')).fill('90');
  await app.tap(app.t('Save'));
  await expect(card).toContainText(app.t('{n} of {m} inside your lab’s range.', { n: 2, m: 2 }));
  await expect(card.locator('.blood-out')).toHaveCount(0);
});
