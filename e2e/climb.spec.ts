import { expect, REAL, test } from './kit';

test('a stamp is announced once without stopping anything, and leads to the trail', async ({ page, app }) => {
  await app.open('today');
  const med = page.getByRole('button', { name: app.say('Meditation') });
  const news = page.locator('.news');
  await med.click();
  await expect(news).toContainText(app.t('{place}, stamped', { place: 'Bariloche' }));
  await expect(page.locator('dialog')).toHaveCount(0);
  await app.looksRight('a stamp');
  await news.getByRole('button').click();
  await expect(page.locator('#trail').getByRole('button', { name: app.say('Patagonia'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(news).toHaveCount(0);
  await app.tab('Today');
  await med.click();
  await med.click();
  await expect(news).toHaveCount(0);
});
test('the night pays in the morning, said once', async ({ page, app }) => {
  await app.open('setup');
  const before = await app.altitude();
  await app.tap(app.t('Skip to tomorrow'));
  const news = page.locator('.news');
  await expect(news).toContainText(app.t('Yesterday'));
  await app.looksRight('morning');
  expect(await app.altitude()).toBeGreaterThan(before);
  await page.clock.runFor(6_500);
  await expect(news).toHaveCount(0);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await expect(news).toHaveCount(0);
});
test('three weeks of skipping never lose a metre', async ({ app }) => {
  await app.open('setup');
  let last = await app.altitude();
  for (let i = 0; i < 21; i++) {
    await app.open('setup');
    await app.tap(app.t('Skip to tomorrow'));
    const now = await app.altitude();
    expect(now).toBeGreaterThanOrEqual(last);
    last = now;
  }
});
test('map, stops, skills and past weeks', async ({ page, app }) => {
  await app.open('climb');
  await page.locator('#trail').getByRole('button', { name: app.say('Atacama'), exact: true }).click();
  await expect(page.locator('#trail h2')).toHaveText(app.t('{n} Step Days', { n: 10 }));
  await page.locator('.map-stop').nth(2).click();
  await expect(page.locator('#trail h2')).toHaveText(app.t('{n} Stability Days', { n: 12 }));
  await expect(page.locator('#trail')).toContainText(app.t('3 goals on the last map open this, from {date}', { date: '' }).trim());
  await app.looksRight('Atacama');
  await app.open('sheet');
  const star = await page.getByRole('img', { name: app.t('Eight-point star of your skills') }).locator('path').first().boundingBox();
  expect(star!.height).toBeGreaterThan(150);
  await page.getByRole('button', { name: app.say('Athletics') }).click();
  await expect(page.locator('main')).toContainText(app.say('Hard, low-impact sessions').slice(1));
  await app.open('body');
  await expect(page.getByRole('heading', { name: app.t('Patterns') })).toBeVisible();
});
test('celebrations can be turned off', async ({ page, app }) => {
  await app.open('setup');
  await page.getByRole('switch', { name: app.t('Celebrations') }).click();
  await app.tab('Today');
  const before = await app.altitude();
  await page.getByRole('button', { name: app.say('Meditation') }).click();
  expect(await app.altitude()).toBeGreaterThan(before);
  await expect(page.locator('.news, dialog')).toHaveCount(0);
});
test('the first morning on a new phone shows no recap', async ({ page, app }) => {
  await app.open('today', REAL);
  await expect(page.locator('.news, dialog')).toHaveCount(0);
});
