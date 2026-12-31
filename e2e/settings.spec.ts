import { readFile } from 'node:fs/promises';
import { setLang } from '../src/i18n';
import { expect, REAL, test } from './kit';

test('language: follows the device, can be picked, and is remembered', async ({ page, app, lang }) => {
  const other = lang === 'pt' ? 'en' : 'pt';
  await app.open('setup');
  await app.tap(other === 'en' ? 'EN' : 'BR');
  setLang(other);
  await expect(page.locator('h1')).toHaveText(app.t('Settings'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', other === 'pt' ? 'pt-BR' : 'en');
  await expect(page.locator('h1')).toHaveText(app.t('Settings'));
  await app.tap(app.t('Auto'));
  setLang(lang);
  await expect(page.locator('h1')).toHaveText(app.t('Settings'));
});
test('what was logged in one language reads in the other', async ({ page, app, lang }) => {
  const other = lang === 'pt' ? 'en' : 'pt';
  await app.open('setup');
  const height = await app.altitude();
  await app.tap(other === 'en' ? 'EN' : 'BR');
  setLang(other);
  expect(await app.altitude()).toBe(height);
  await app.tab('Nutrition');
  await expect(page.getByText(app.say('Scrambled eggs'))).toBeVisible();
  setLang(lang);
});
test('theme: the header button wins over the device, and is remembered', async ({ page, app, mode }) => {
  const other = mode === 'dark' ? 'light' : 'dark';
  await app.open('today');
  await app.tap(other === 'dark' ? app.t('Switch to dark') : app.t('Switch to light'));
  await expect(page.locator('[data-mode]')).toHaveAttribute('data-mode', other);
  // The phone's own bar follows the page, whatever the phone's theme is.
  const bar = () => page.evaluate(() => { const probe = document.createElement('i'); probe.style.color = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content; document.body.append(probe); const color = getComputedStyle(probe).color; probe.remove(); return color === getComputedStyle(document.querySelector('.app')!).backgroundColor; });
  await expect.poll(bar).toBe(true);
  await app.tab('Nutrition');
  await expect.poll(bar).toBe(true);
  await page.reload();
  await expect(page.locator('[data-mode]')).toHaveAttribute('data-mode', other);
  await app.open('setup');
  await page.getByRole('switch', { name: app.t('Follow the device theme') }).click();
  await expect(page.locator('[data-mode]')).toHaveAttribute('data-mode', mode);
});
test('targets and body numbers reach the other screens', async ({ page, app }) => {
  await app.open('setup', REAL);
  await app.tap(app.t('More {x}', { x: app.t('Water').toLowerCase() }));
  await page.getByRole('textbox', { name: app.t('Protein'), exact: true }).fill('111');
  await app.tab('Today');
  await expect(page.getByText(app.t('of {n} ml', { n: app.lang === 'pt' ? '2.250' : '2,250' }))).toBeVisible();
  await app.tab('Nutrition');
  await app.tile(app.t('Protein'));
  await expect(page.locator('dialog').getByText('/ 111 g')).toBeVisible();
});
test('own meds: add, tick, remove', async ({ page, app }) => {
  await app.open('setup', REAL);
  await app.tap(app.t('+ Add med'));
  await page.getByLabel(app.t('Name'), { exact: true }).fill('Magnésio XR');
  await page.getByRole('dialog').locator('.days button').nth(new Date(await page.evaluate(() => Date.now())).getDay() === 0 ? 0 : 6).click();
  await app.looksRight('add med');
  await app.tap(app.t('Add'));
  await app.tab('Today');
  await page.getByRole('button', { name: 'Magnésio XR' }).click();
  expect(await app.altitude()).toBeGreaterThan(0);
  await app.open('sheet', REAL);
  await expect(page.getByText(app.say('Moonstone Drops'))).toBeVisible();
  await app.open('setup', REAL);
  await page.getByRole('button', { name: app.t('Change {x}', { x: 'Magnésio XR' }) }).click();
  await expect(page.locator('.days button[aria-pressed=true]')).toHaveCount(6);
  // Switched off, it stays in Settings and leaves the day.
  await page.keyboard.press('Escape');
  const on = page.getByRole('switch', { name: 'Magnésio XR' });
  await on.click();
  await expect(on).toHaveAttribute('aria-checked', 'false');
  await app.tab('Today');
  await expect(page.getByText('Magnésio XR')).toHaveCount(1);
  await app.open('setup', REAL);
  await page.getByRole('button', { name: app.t('Change {x}', { x: 'Magnésio XR' }) }).click();
  await app.tap(app.t('Remove'));
  await expect(page.getByText('Magnésio XR')).toHaveCount(0);
});
test('backup and restore', async ({ page, app }) => {
  await app.open('today', REAL);
  for (let i = 0; i < 4; i++) await app.tap('+750');
  const height = await app.altitude();
  await app.open('setup', REAL);
  const saving = page.waitForEvent('download');
  await app.tap(app.t('Export'));
  const file = await (await saving).path();
  expect(JSON.parse(await readFile(file, 'utf8'))).toMatchObject({ version: 1, history: [{ at: expect.any(Number), what: expect.stringMatching(/waterMl$/), to: 750 }, expect.anything(), expect.anything(), expect.anything()] });
  // As on a new phone.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  expect(await app.altitude()).toBe(0);
  await app.open('setup', REAL);
  const input = page.locator('input[type=file]');
  await input.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"no":1}') });
  await expect(page.getByText(app.t('That file is not a horizon backup'))).toBeVisible();
  await input.setInputFiles(file);
  await expect(page.getByText(app.t('Backup restored'))).toBeVisible();
  expect(await app.altitude()).toBe(height);
});
test('opens without internet after the first visit', async ({ page, app, context }) => {
  await app.open('today', REAL);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await page.getByRole('button', { name: app.say('Meditation') }).click();
  expect(await app.altitude()).toBeGreaterThan(0);
});
test('the demo can start today over, and a sleeping buff says so', async ({ page, app }) => {
  await app.open('setup');
  await app.tap(app.t('Start today over'));
  await app.open('sheet', REAL);
  await expect(page.locator('.tile.asleep')).toHaveCount(2);
  await app.looksRight('buffs asleep');
  await page.locator('button.tile', { hasText: app.say('Persuasion') }).click();
  await expect(page.locator('#star h2')).toHaveText(app.say('Persuasion'));
  await expect(page.locator('#star h2')).toBeInViewport();
});
test('with no meds yet, Today leads to the place to add them', async ({ page, app }) => {
  await app.open('today', REAL);
  await app.tap(new RegExp(app.t('Add in Settings')));
  await expect(page.getByRole('button', { name: app.t('Settings'), exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: app.t('+ Add med') })).toBeInViewport();
});
