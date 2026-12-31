import { expect, REAL, test, type App } from './kit';
import { photo } from './label';

const day = (app: App, n: number) => app.page.locator('.month button', { has: app.page.getByText(String(n), { exact: true }) });

test('the clock opens the month, and a second tap goes back', async ({ page, app }) => {
  await app.open('nutrition');
  await app.tap(app.t('History'));
  await expect(page.locator('h1')).toHaveText(app.t('History'));
  await expect(day(app, 16)).toHaveAttribute('aria-pressed', 'true');
  await expect(day(app, 17)).toBeDisabled();
  await app.tap(app.t('Month before'));
  await expect(day(app, 30)).toHaveAttribute('aria-pressed', 'true');
  await app.tap(app.t('History'));
  await expect(page.locator('h1')).toHaveText(app.t('Nutrition'));
});
test('a day gone by is put right without touching today', async ({ page, app }) => {
  await app.open('history');
  await day(app, 14).click();
  await expect(page.locator('.goals li')).toHaveCount(6);
  await expect(page.locator('.tile')).toHaveCount(0);
  await app.tap(app.t('Edit'));
  await app.looksRight('a day being edited');
  await app.tap(app.t('Add a can'));
  await expect(page.locator('dialog .wheels')).toBeVisible();
  await app.tap(app.t('Save'));
  await app.add('Saved', 'Dinner');
  await page.locator('dialog .foods .line').first().click();
  await page.locator('dialog .btn.main.big').click();
  await app.tile(app.t('Weight'));
  await page.locator('dialog input').fill('67');
  await app.tap(app.t('Save'));
  await expect(page.locator('.tile', { hasText: app.t('Weight') })).toContainText('67');
  await app.tap(app.t('Add training'));
  await app.looksRight('add training');
  await app.tap(app.say('Lower Body'));
  await app.tap(app.t('Tick all'));
  await app.looksRight('a workout forgotten');
  await app.tap(app.t('Close'));
  await expect(page.locator('main')).toContainText(app.t('{n} of {m} sets', { n: 21, m: 21 }));
  await app.tap(app.t('Add training'));
  await app.tap(app.t('Cardio'));
  await app.looksRight('cardio forgotten');
  await app.tap(app.say('Bike'));
  await app.tap(app.t('Save'));
  await page.locator('main .line', { hasText: app.say('Bike') }).click();
  await app.looksRight('cardio of a day');
  await app.tap(app.t('Remove'));
  await expect(page.locator('main')).not.toContainText(app.say('Bike'));
  await app.tap(app.t('See the log'));
  await expect(page.locator('main')).toContainText('67');
  await expect(page.locator('main')).toContainText(app.say('Lower Body'));
  await app.looksRight('the log of a day');
  // Another day, another log.
  await day(app, 13).click();
  await expect(page.locator('main')).not.toContainText(app.say('Lower Body'));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('horizon.demo.v1')!).days);
  expect(saved['2026-12-14'].lifts.lower.clock).toEqual({ bankedMs: 0, startedAt: null });
  expect(saved['2026-12-14'].weightKg).toBe(67);
  expect(saved['2026-12-16'].cans).toEqual(['11:30']);
  expect(saved['2026-12-16'].weightKg).toBeUndefined();
});

/** Claude as the page that hosts the demo offers it, silent while there is no internet. */
const claude = (app: App) => app.page.addInitScript(() => {
  const items = [{ name: 'Moqueca', grams: 300, kcal: 420, protein: 35, carbs: 12, fat: 26, sugar: 0 }];
  (window as unknown as { claude: unknown }).claude = { use: async (n: string) => (n === 'sample' ? { limits: async () => ({ images: true }), json: async () => ({ items }) } : null) };
});
test('a photo without internet waits with its meal, and is read when there is internet again', async ({ page, app, context }) => {
  await claude(app);
  await app.open('nutrition', REAL);
  await context.setOffline(true);
  await app.add('AI Meal', 'Dinner');
  await page.locator('dialog input[type=file]').setInputFiles(await photo(page, null));
  await page.locator('dialog textarea').fill('moqueca da Rita');
  await app.tap(app.t('Estimate'));
  await expect(page.getByRole('status')).toBeVisible();
  await app.looksRight('no internet');
  await app.tap(app.t('Add to {meal}', { meal: app.say('Dinner').toLowerCase() }));
  const dinner = page.locator('section.card', { has: page.getByRole('heading', { name: app.say('Dinner'), exact: true }) });
  await expect(dinner.locator('.plates img')).toBeVisible();
  await expect(dinner.locator('[data-look=wait]')).toHaveCount(1);
  await app.looksRight('a photo waiting');
  await dinner.locator('.plates button').click();
  await expect(page.locator('dialog')).toContainText(app.t('Waiting for internet'));
  await expect(page.locator('dialog')).toContainText('moqueca da Rita');
  await page.keyboard.press('Escape');
  await context.setOffline(false);
  await expect(dinner).toContainText('Moqueca');
  await expect(dinner.locator('[data-look]')).toHaveCount(0);
  await dinner.locator('.plates button').click();
  await expect(page.locator('dialog img')).toBeVisible();
  await app.looksRight('photo of a meal');
  await app.tap(app.t('Remove photo'));
  await expect(dinner.locator('.plates')).toHaveCount(0);
  await expect(dinner).toContainText('Moqueca');
});
test('the photo of an estimate stays with the meal and shows in the history', async ({ page, app }) => {
  await claude(app);
  await app.open('nutrition', REAL);
  await app.add('AI Meal', 'Lunch');
  await page.locator('dialog input[type=file]').setInputFiles(await photo(page, null));
  await app.tap(app.t('Estimate'));
  await app.tap(app.t('Add to {meal}', { meal: app.say('Lunch').toLowerCase() }));
  await expect(page.locator('.plates img')).toBeVisible();
  await page.reload();
  await app.open('history', REAL);
  await expect(page.locator('.plates img')).toBeVisible();
  await expect(day(app, 16)).toHaveAttribute('data-level', '1');
});
test('the calendar shows goals reached, or how much of one thing', async ({ page, app }) => {
  await app.open('history');
  const water = page.locator('.goals [data-goal=water]');
  for (const n of [13, 14, 15]) {
    await day(app, n).click();
    const said = await day(app, n).getAttribute('aria-label');
    await expect(water).toHaveAttribute('data-reached', String(said!.includes(app.t('Water'))));
    await expect(day(app, n).locator('.reached svg')).toHaveCount(await page.locator('.goals [data-reached=true]').count());
  }
  await expect(page.locator('.reached').first()).toBeVisible();
  for (const what of ['Water', 'Steps', 'Caffeine', 'Sugar']) {
    await page.locator('.month-what .menu-btn').click();
    await page.locator('.month-what .menu-list button', { hasText: app.say(what) }).click();
    await expect(page.locator('.reached')).toHaveCount(0);
    await expect(day(app, 14).locator('.much')).toHaveText(/\d/);
    await app.looksRight(`the calendar of ${what}`);
  }
});
test('the calendar explains its icons, also with nothing logged', async ({ page, app }) => {
  await app.open('history', REAL);
  await app.tap(app.t('What the icons mean'));
  await expect(page.locator('dialog .goals li')).toHaveCount(8);
  await app.looksRight('what the icons mean');
});
test('a day with an assessment carries the scale, and its log says what it was', async ({ page, app }) => {
  await app.open('history');
  const tile = page.locator('.month button', { has: page.locator('b') }).and(page.locator(`[aria-label*="${app.t('Assessment or blood test')}"]`)).last();
  await tile.click();
  await expect(page.locator('main')).toContainText(app.say('BIA'));
  await app.looksRight('a day with an assessment');
});
