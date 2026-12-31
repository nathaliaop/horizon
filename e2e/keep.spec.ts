import { expect, test } from './kit';

test('a dot on Body says the goal is reached, and nothing changes without a tap', async ({ page, app }) => {
  const dot = page.locator('.nav .dot');
  await app.open('setup');
  await expect(dot).toHaveCount(0);
  await page.getByRole('textbox', { name: app.t('Goal weight'), exact: true }).fill('68.5');
  await page.keyboard.press('Enter');
  await expect(dot).toHaveCount(1);
  await app.looksRight('the dot');
  await app.open('body');
  await expect(page.getByRole('navigation').getByRole('button', { name: app.say('Body'), exact: true })).toHaveAttribute('aria-description', app.t('Your weight has a question for you'));
  await app.looksRight('goal reached');
  await app.tap(app.t('Keep my weight'));
  const card = page.locator('.card').filter({ has: page.locator('.hold') });
  const kcal = async () => Number((await card.innerText()).match(/([\d.,]+) kcal/)![1]!.replace(/[.,]/g, ''));
  const before = await kcal();
  await app.looksRight('keeping');
  await page.locator('.to-goal').click();
  await expect(page.locator('dialog')).toContainText(app.t('Your range'));
  await app.looksRight('goal while keeping');
  await page.keyboard.press('Escape');
  await app.tap(app.t('Eat {n} kcal more a day', { n: 100 }));
  expect(await kcal()).toBe(before + 100);
  await expect(card.getByRole('button')).toHaveCount(0);
  await expect(dot).toHaveCount(0);
  await app.looksRight('waiting two weeks');
  // Far over the range, the way back is offered.
  await app.tap(new RegExp(`^${app.t('Log weight')}`));
  await page.getByLabel(app.t('Weight in kilos')).fill('90');
  await app.tap(app.t('Save'));
  await expect(dot).toHaveCount(1);
  await app.looksRight('over the range');
  await card.getByRole('button').click();
  await expect(card).toHaveCount(0);
  await expect(dot).toHaveCount(0);
});
