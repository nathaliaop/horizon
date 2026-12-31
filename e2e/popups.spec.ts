import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test, type App, PICTURE } from './kit';
import { KNOWN, list, photo } from './label';

const POPUPS: Record<string, (app: App, page: Page) => Promise<void>> = {
  climber: async (app) => { await app.open('climb'); await app.tap(app.t('Make your climber')); },
  race: async (app, page) => { await app.open('running'); await page.locator('main .tile').first().click(); },
  'bed clock': async (app, page) => { await app.open('today'); await page.locator('.sleep .cell').first().click(); },
  'wake clock': async (app, page) => { await app.open('today'); await page.locator('.sleep .cell').nth(1).click(); },
  'exercise how to': async (app, page) => { await app.open('strength'); await page.locator('.fold button').nth(1).click(); await page.getByRole('dialog').getByRole('button', { name: app.t('How to'), exact: true }).click(); },
  'exercise setup': async (app, page) => { await app.open('strength'); await page.locator('.fold button').nth(2).click(); await page.getByRole('dialog').getByRole('button', { name: app.t('Machine'), exact: true }).click(); },
  'resting': async (app, page) => { await app.open('strength'); await page.locator('.fold button').nth(1).click(); const third = page.locator('.set button').nth(2); if (await third.getAttribute('aria-pressed') === 'true') await third.click(); await third.click(); },
  'second of a pair': async (app, page) => { await app.open('strength'); await page.locator('.fold button').nth(3).click(); await page.getByRole('dialog').getByRole('button', { name: app.t('How to'), exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: /^B · / }).click(); },
  'alone': async (app, page) => { await app.open('strength'); await page.getByRole('button', { name: app.say('Lower'), exact: true }).click(); await page.locator('.fold button').last().click(); },
  exercise: async (app, page) => { await app.open('strength'); await page.locator('.fold button').nth(1).click(); },
  speeds: async (app, page) => { await app.open('running'); await page.getByRole('button', { name: app.t('Change speeds') }).first().click(); },
  'play wii': async (app, page) => { await app.open('running'); await page.getByRole('button', { name: 'Wii Sports' }).click(); },
  'play saber': async (app, page) => { await app.open('running'); await page.getByRole('button', { name: 'Beat Saber' }).click(); },
  play: async (app, page) => { await app.open('running'); await page.getByRole('button', { name: 'Ring Fit' }).click(); },
  'stretch how to': async (app, page) => { await app.open('stability'); await page.getByRole('button', { name: app.t('Stretches'), exact: true }).click(); await app.tap(app.t('How to')); },
  'ways to add': async (app) => { await app.open('nutrition'); await app.tap(app.t('Add to {meal}', { meal: app.say('Lunch').toLowerCase() })); },
  search: async (app) => { await app.open('nutrition'); await app.add('Search'); },
  barcode: async (app, page) => { await list(page); await app.open('nutrition'); await app.add('Barcode'); await page.locator('dialog input[type=file]').setInputFiles(await photo(page, KNOWN.bars)); await expect(page.getByText('Granola Teste')).toBeVisible(); },
  'scan, before a code': async (app) => { await app.open('nutrition'); await app.add('Barcode'); },
  'logged food': async (app, page) => { await app.open('nutrition'); await page.locator('.food').first().click(); },
  portion: async (app, page) => { await app.open('nutrition'); await app.add('Search'); await page.locator('.foods .line').first().click(); },
  saved: async (app) => { await app.open('nutrition'); await app.add('Saved'); },
  ai: async (app, page) => { await app.open('nutrition'); await app.add('AI Meal'); await page.getByLabel(app.t('Describe the meal')).fill('150 g salmao, arroz'); await app.tap(app.t('Estimate')); await expect(page.getByText(app.t('Estimate, from the food table'))).toBeVisible(); },
  'move how to': async (app) => { await app.open('stability'); await app.tap(app.t('How to')); },
  'run by hand': async (app, page) => { await app.open('running'); await page.locator('.run-next').getByRole('button', { name: app.t('Did it') }).first().click(); },
  time: async (app) => { await app.open('strength'); await app.tap(app.t('Fix the time')); },
  plan: async (app) => { await app.open('running'); await app.tap(app.t('The plan')); },
  'past runs': async (app) => { await app.open('running'); await app.tap(app.t('Past runs')); },
  weight: async (app) => { await app.open('body'); await app.tap(new RegExp(`^${app.t('Log weight')}`)); },
  skinfold: async (app, page) => { await app.open('body'); await page.locator('.all summary').first().click(); await page.locator('main input[type=file]').first().setInputFiles(PICTURE); },
  bioimpedance: async (app, page) => { await app.open('body'); await page.locator('main input[type=file]').first().setInputFiles(PICTURE); await app.tap(app.say('BIA')); },
  ...Object.fromEntries(([
    ['nutrition', 'Left to eat'], ['nutrition', 'Protein'], ['nutrition', 'Added sugar|tile'],
    ['sheet', 'Vitality'], ['sheet', 'Determination'],
  ] as const).map(([route, label]) => [`${route} ${label}`, async (app: App) => { await app.open(route); await app.tile(app.t(label)); }])),
  fold: async (app, page) => { await app.open('body'); await page.locator('.all summary').first().click(); await page.locator('.readings button').first().click(); },
  goal: async (app, page) => { await app.open('body'); await page.locator('.to-goal').click(); },
  'new med': async (app) => { await app.open('setup'); await app.tap(app.t('+ Add med')); },
};
for (const [name, open] of Object.entries(POPUPS)) {
  test(`${name} popup reads, fits, is accessible and closes`, async ({ page, app }) => {
    for (const width of [390, 340]) {
      await page.setViewportSize({ width, height: 844 });
      await open(app, page);
      await expect(page.locator('dialog')).toBeVisible();
      await app.looksRight(`${name} at ${width}`);
      if (width === 390) {
        await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
        const { violations } = await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa']).analyze();
        expect.soft(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? ''}`))).toEqual([]);
        await page.keyboard.press('Escape');
      } else await app.tap(app.t('Close'));
      await expect(page.locator('dialog')).toHaveCount(0);
      await page.goto('about:blank');
    }
  });
}
