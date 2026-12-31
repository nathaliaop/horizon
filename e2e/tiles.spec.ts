import { expect, REAL, test } from './kit';

test('meds and care are ticked on the page, right under the tiles, and stay', async ({ page, app }) => {
  await app.addMed('B12');
  for (const name of ['B12', 'Meditation']) await page.getByRole('button', { name: app.say(name) }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await page.reload();
  for (const name of ['B12', 'Meditation']) await expect(page.getByRole('button', { name: app.say(name) })).toHaveAttribute('aria-pressed', 'true');
});
test('water and caffeine go in with one tap on the tile, and come out with the minus', async ({ page, app }) => {
  await app.open('today', REAL);
  const water = page.locator('.water .num');
  await app.tile(app.t('Add a glass of water'));
  await expect(water).toHaveText('250');
  await app.tap(app.t('Take back {n} ml', { n: 250 }));
  await expect(water).toHaveText('0');
  const can = page.locator('.tile', { hasText: app.t('Caffeine') });
  await can.locator('.cover').click({ position: { x: 24, y: 24 } });
  await expect(can.locator('.num')).toHaveText('80');
  await app.tap(app.t('Take back a can'));
  await expect(can.locator('.num')).toHaveText('0');
  for (let i = 0; i < 6; i++) await can.locator('.cover').click({ position: { x: 24, y: 24 } });
  await expect(can.locator('.num')).toHaveText('400');
  await expect(page.getByRole('button', { name: app.t('Add a can') })).toBeDisabled();
  await app.looksRight('caffeine at its limit');
  await app.tap(app.t('Take back a can'));
  await expect(can.locator('.num')).toHaveText('320');
  await expect(page.locator('dialog')).toHaveCount(0);
});
test('a nutrient shows where it came from', async ({ page, app }) => {
  await app.open('nutrition');
  await app.tile(app.t('Protein'));
  await expect(page.getByRole('dialog').locator('.line').first()).toBeVisible();
});
test('the session clock starts and finishes, goes on after a finish, and the rest length lives in settings', async ({ page, app }) => {
  await app.open('strength', REAL);
  await app.tap(app.t('Session {x}, start', { x: '0:00' }));
  await page.clock.runFor(3_000);
  await page.getByRole('main').getByText(app.t('Finish'), { exact: true }).click();
  await expect(page.locator('.tile:has(.hour)')).toContainText(app.t('Resume'));
  // The drawn clock tells the time of day.
  const turn = (hand: string) => page.locator(`.tile ${hand}`).getAttribute('transform');
  const now = await page.evaluate(() => [new Date().getHours(), new Date().getMinutes()] as const);
  expect([await turn('.hour'), await turn('.minute')]).toEqual([`rotate(${(now[0] % 12) * 30 + now[1] / 2})`, `rotate(${now[1] * 6})`]);
  await page.getByRole('main').getByText(app.t('Resume'), { exact: true }).click();
  await expect(page.getByRole('button', { name: /0:0[3-9]/ })).toContainText(app.t('Finish'));
  await app.open('setup', REAL);
  await page.locator('.menu-btn').click();
  await page.locator('.menu-list').getByRole('button', { name: '1:00' }).click();
  await app.open('strength', REAL);
  await page.locator('.fold button').first().click();
  await page.getByRole('dialog').locator('.btn.main').click();
  await expect(page.getByRole('dialog').getByRole('timer')).toContainText(/1:00|0:59/);
});
test('the runs of the week are swiped through', async ({ page, app }) => {
  await app.open('running');
  const box = page.locator('.swipe');
  const cards = box.locator('.card');
  await expect(cards).toHaveCount(5);
  await expect(cards.filter({ hasText: new RegExp(`^(${app.t('Up next, {day}', { day: '' }).trim()}|${app.t('Today')})`) }).first()).toBeInViewport({ ratio: 0.9 });
  await box.evaluate((e) => { e.scrollLeft = 0; });
  await expect(cards.first()).toBeInViewport({ ratio: 0.9 });
  await box.evaluate((e) => { e.scrollLeft = e.scrollWidth; });
  await expect(cards.last()).toBeInViewport({ ratio: 0.9 });
  await expect(page.locator('.swipe-at i').last()).toHaveClass(/at/);
});
test('the goal tile leads to where the goal is changed', async ({ page, app }) => {
  await app.open('body');
  await page.locator('.to-goal').click();
  await app.tap(app.t('Change the goal'));
  await expect(page.locator('h1')).toHaveText(app.t('Settings'));
});
test('an elixir is drunk from the sheet', async ({ page, app }) => {
  await app.addMed('B12');
  await app.open('sheet', REAL);
  const first = page.locator('button.line').first();
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
});
test('the check-in is finished with Done, folds into one line and opens again', async ({ page, app }) => {
  await app.open('today', REAL);
  const done = page.getByRole('button', { name: app.t('Done'), exact: true });
  const mood = page.getByRole('group', { name: app.t('Mood') });
  for (const group of ['Mood', 'Stress', 'Energy'] as const) { await expect(done).toBeDisabled(); await page.getByRole('group', { name: app.t(group) }).getByRole('button').first().click(); }
  await done.click();
  await expect(page.getByRole('img', { name: app.t('Check-in complete') })).toBeVisible();
  await expect(mood).toHaveCount(0);
  await page.getByRole('button', { name: new RegExp(`^${app.t('Check-in')}`) }).click();
  await expect(mood).toBeVisible();
});
