import { expect, REAL, test, type App } from './kit';
import { KNOWN, list, MISSING, NO_NET, photo } from './label';

const openScan = async (app: App) => { await app.open('nutrition', REAL); await app.add('Barcode'); };

test('a photo of a barcode finds the product, and says why when it cannot', async ({ page, app }) => {
  await list(page);
  await openScan(app);
  await expect(page.locator('dialog label.btn.main')).toHaveText(app.t('Take a photo of the barcode'));
  const input = page.locator('dialog input[type=file]');
  await input.setInputFiles(await photo(page, null));
  await expect(page.getByText(app.t('No barcode found in the photo. Get closer, in good light.'))).toBeVisible();
  await input.setInputFiles(await photo(page, MISSING.bars));
  await expect(page.getByText(app.t('{code} is not in the open food list yet. Try Search or AI Meal.', { code: MISSING.code }))).toBeVisible();
  await input.setInputFiles(await photo(page, NO_NET.bars));
  await expect(page.getByText(app.t('Read {code}, but the food list cannot be reached from here. Try Search or AI Meal.', { code: NO_NET.code }))).toBeVisible();
  await input.setInputFiles(await photo(page, KNOWN.bars, true));
  await expect(page.getByText('Granola Teste')).toBeVisible();
  await page.locator('dialog .btn.main.big').click();
  await expect(page.locator('.food', { hasText: '160' })).toBeVisible();
});
test('the live camera opens by itself, reads the code and is switched off', async ({ page, app }) => {
  await list(page);
  await page.addInitScript((bars) => {
    navigator.mediaDevices.getUserMedia = async () => {
      const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d')!;
      const paint = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1280, 720); x.fillStyle = '#111'; [...bars].forEach((m, i) => { if (m === '1') x.fillRect(260 + i * 8, 200, 8, 300); }); requestAnimationFrame(paint); };
      paint();
      const stream = c.captureStream(15);
      (window as unknown as { shot: MediaStream }).shot = stream;
      return stream;
    };
  }, KNOWN.bars);
  await openScan(app);
  await expect(page.getByText('Granola Teste')).toBeVisible({ timeout: 15_000 });
  expect(await page.evaluate(() => (window as unknown as { shot: MediaStream }).shot.getTracks().every((k) => k.readyState === 'ended'))).toBe(true);
});
test('AI meal sends the photo and the description together', async ({ page, app }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { claude: unknown; sent: unknown };
    const sample = { limits: async () => ({ images: true }), json: async (input: string, o: { images?: Blob[] }) => { w.sent = { input, images: o.images?.length ?? 0 }; return { items: [{ name: 'Moqueca', grams: 300, kcal: 420, protein: 35, carbs: 12, fat: 26, sugar: 0 }] }; } };
    w.claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
  });
  await app.open('nutrition', REAL);
  await app.add('AI Meal');
  await page.locator('dialog input[type=file]').setInputFiles(await photo(page, null));
  await page.getByLabel(app.t('Describe the meal')).fill('moqueca com dende');
  await app.tap(app.t('Estimate'));
  await expect(page.locator('dialog .line').filter({ hasText: 'Moqueca' })).toBeVisible();
  const sent = await page.evaluate(() => (window as unknown as { sent: { input: string; images: number } }).sent);
  expect(sent.images).toBe(1);
  expect(sent.input).toContain('moqueca com dende');
});
test('search is only a bar and a list, and the portion comes after', async ({ page, app }) => {
  await app.open('nutrition', REAL);
  await app.add('Search', 'Dinner');
  await expect(page.locator('dialog .seg')).toHaveCount(0);
  await page.getByRole('searchbox').fill('salmao');
  await page.locator('.foods .line').first().click();
  await app.tap(app.t('Back to the search'));
  await expect(page.getByRole('searchbox')).toHaveValue('salmao');
  await page.locator('.foods .line').first().click();
  await page.locator('dialog .btn.main.big').click();
  await expect(page.locator('section.card', { has: page.getByRole('heading', { name: app.say('Dinner'), exact: true }) })).toContainText(app.say('Grilled salmon'));
});
test('with a working camera there is no photo button', async ({ page, app }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d')!; const paint = () => { x.fillRect(0, 0, 640, 360); requestAnimationFrame(paint); }; paint(); return c.captureStream(15); };
  });
  await openScan(app);
  await expect(page.locator('dialog')).toContainText(app.t('Point at the barcode'), { timeout: 15_000 });
  await expect(page.locator('dialog input[type=file]')).toHaveCount(0);
  await app.looksRight('live camera');
});
test('AI meal opens the camera, takes the photo and switches it off', async ({ page, app }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { claude: unknown; images: number; shot: MediaStream };
    const sample = { limits: async () => ({ images: true }), json: async (_: string, o: { images?: Blob[] }) => { w.images = o.images?.length ?? 0; return { items: [{ name: 'Moqueca', grams: 300, kcal: 420, protein: 35, carbs: 12, fat: 26, sugar: 0 }] }; } };
    w.claude = { use: async (n: string) => (n === 'sample' ? sample : null) };
    navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d')!; const paint = () => { x.fillStyle = '#b86'; x.fillRect(0, 0, 1280, 720); requestAnimationFrame(paint); }; paint(); w.shot = c.captureStream(15); return w.shot; };
  });
  const off = () => page.evaluate(() => (window as unknown as { shot: MediaStream }).shot.getTracks().every((k) => k.readyState === 'ended'));
  await app.open('nutrition', REAL);
  await app.add('AI Meal');
  await page.getByRole('button', { name: app.t('Take the photo') }).click({ timeout: 15_000 });
  await expect(page.getByRole('img', { name: app.t('Your plate') })).toBeVisible();
  expect(await off()).toBe(true);
  await app.looksRight('plate photo');
  await app.tap(app.t('Take another'));
  await page.getByRole('button', { name: app.t('Take the photo') }).click({ timeout: 15_000 });
  await app.tap(app.t('Estimate'));
  await expect(page.locator('dialog .line').filter({ hasText: 'Moqueca' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { images: number }).images)).toBe(1);
  await app.tap(app.t('Take another'));
  await expect(page.getByRole('button', { name: app.t('Take the photo') })).toBeVisible({ timeout: 15_000 });
  await app.tap(app.t('Close'));
  expect(await off()).toBe(true);
});
test('calories are only added up for the day', async ({ page, app }) => {
  await app.open('nutrition');
  await expect(page.locator('section.card:has(.food)').first()).not.toContainText('kcal');
});
test('macros say what is left, and added sugar what was eaten', async ({ page, app }) => {
  await app.open('nutrition');
  const tile = (name: Parameters<typeof app.t>[0]) => page.locator('.tile', { has: page.getByText(app.t(name), { exact: true }) });
  for (const name of ['Protein', 'Carbs', 'Fat'] as const) await expect(tile(name)).toContainText(new RegExp(`${app.t('g left')}|${app.t('g over')}`));
  await expect(tile('Added sugar|tile')).toContainText('/ 25 g');
});
