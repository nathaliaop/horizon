import { expect, REAL, ROUTES, test } from './kit';

test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

test('on a computer the menu is one bar on top that covers nothing', async ({ page, app }) => {
  for (const route of ROUTES) {
    await app.open(route, REAL);
    await app.looksRight(`${route}, wide`);
    const bar = (await page.locator('.topbar').boundingBox())!;
    const nav = (await page.locator('.nav > div').boundingBox())!;
    const last = (await page.locator('.nav button').last().boundingBox())!;
    const tools = (await page.locator('.tools').boundingBox())!;
    expect(nav.y >= bar.y && nav.y + nav.height <= bar.y + bar.height, route).toBe(true);
    expect(last.x + last.width, `${route}: the tabs stop before the icons`).toBeLessThanOrEqual(tools.x);
    expect((await page.locator('h1').boundingBox())!.y, route).toBeGreaterThan(bar.y + bar.height);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    expect((await page.locator('.topbar').boundingBox())!.y, `${route}: it stays on top`).toBe(0);
  }
});
test('at the narrowest wide screen the bar still fits', async ({ page, app }) => {
  await page.setViewportSize({ width: 840, height: 700 });
  for (const route of ['today', 'climb', 'setup'] as const) {
    await app.open(route, REAL);
    await app.looksRight(`${route}, 840`);
    const last = (await page.locator('.nav button').last().boundingBox())!;
    expect(last.x + last.width).toBeLessThanOrEqual((await page.locator('.tools').boundingBox())!.x);
  }
});
test('on a computer Train is a list, and what is picked in it opens beside it', async ({ page, app }) => {
  await app.open('strength', REAL);
  const list = page.getByRole('navigation', { name: app.t('Training') });
  const [aside, rest] = [(await list.boundingBox())!, (await page.locator('main.desk > section').boundingBox())!];
  expect(aside.x + aside.width).toBeLessThan(rest.x);
  const all = await list.getByRole('button').count();
  expect(all).toBeGreaterThanOrEqual(8);
  const seen = new Set<string>();
  for (let i = 0; i < all; i++) {
    await list.getByRole('button').nth(i).click();
    await expect(list.locator('[aria-current]')).toHaveCount(1);
    await expect(list.getByRole('button').nth(i)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.swipe-at')).toHaveCount(0);
    seen.add(await page.locator('main.desk > section').innerText());
    await app.looksRight(`Train, ${i + 1} in the list`);
  }
  expect(seen.size, 'each opens something else').toBe(all);
});
test('on a computer the moves are listed, and one tap opens another', async ({ page, app }) => {
  await app.open('stability', REAL);
  const moves = page.locator('.moves button');
  expect(await moves.count()).toBeGreaterThan(1);
  await moves.nth(1).click();
  await expect(moves.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.one-move h2')).toHaveText((await moves.nth(1).locator('.name').textContent())!);
});
test('on a computer Body shows both methods and the four sides, and a name in the chart picks its line', async ({ page, app }) => {
  await app.open('body', new URL('http://localhost:4181/').href);
  await expect(page.getByRole('group', { name: app.t('Method') })).toHaveCount(0);
  for (const name of ['Skinfold', 'BIA']) await expect(page.locator('main').getByRole('heading', { name: app.say(name), exact: true })).toBeVisible();
  await expect(page.locator('.views .shots')).toHaveCount(4);
  const names = page.getByRole('group', { name: app.t('Measure') }).getByRole('button');
  await expect(names).toHaveCount(4);
  const lines = page.locator('.trend .trend-line');
  const all = await lines.count();
  expect(all).toBeGreaterThan(1);
  await names.nth(1).click();
  await expect(lines).toHaveCount(1);
  await app.looksRight('Body, one line');
  await names.nth(1).click();
  await expect(lines).toHaveCount(all);
});
test('on a computer the three columns of Body end together, with the blood test under them from side to side', async ({ page, app }) => {
  await app.open('body', new URL('http://localhost:4181/').href);
  const card = async (name: string) => (await page.locator('main .card').filter({ has: page.getByRole('heading', { name, exact: true }) }).first().boundingBox())!;
  const [folds, scale, blood] = [await card(app.say('Skinfold')), await card(app.say('BIA')), await card(app.t('Blood test'))];
  expect(scale.y).toBeCloseTo(folds.y, 0);
  expect(blood.y).toBeGreaterThan(folds.y + folds.height);
  expect(blood.width).toBeGreaterThan(folds.width * 3);
  const ends = await page.locator('main .card').evaluateAll((all) => [...new Set(all.map((x) => x.parentElement!))].filter((x) => x.matches('.beside, .under')).map((x) => x.lastElementChild!.getBoundingClientRect().bottom));
  expect(ends).toHaveLength(2);
  expect(Math.max(...ends) - Math.min(...ends)).toBeLessThan(2);
});
test('a page longer than the window fades at the foot until its end, and one that fits does not', async ({ page, app }) => {
  const fade = page.locator('.more');
  await page.setViewportSize({ width: 1440, height: 900 });
  await app.open('body', new URL('http://localhost:4181/').href);
  await expect(fade).toBeVisible();
  await expect(fade).toHaveCSS('pointer-events', 'none');
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(fade).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(fade).toHaveCount(0);
  await app.open('today', new URL('http://localhost:4181/').href);
  await expect(fade).toHaveCount(0);
});
test('on a computer the dark look reads well too', async ({ page, app }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const route of ROUTES) {
    await app.open(route, new URL('http://localhost:4181/').href);
    await expect(page.locator('[data-mode=dark]')).toHaveCount(1);
    await app.looksRight(`${route}, wide and dark`);
  }
});
test('windows open in the middle', async ({ page, app }) => {
  await app.open('nutrition', REAL);
  await app.tap(app.t('Add to {meal}', { meal: app.say('Breakfast').toLowerCase() }));
  await page.waitForTimeout(400);
  const box = (await page.locator('dialog').boundingBox())!;
  expect(Math.abs(box.y + box.height / 2 - 400)).toBeLessThan(3);
});
test('on a computer the ways to add food stand in one line', async ({ page, app }) => {
  await app.open('nutrition', REAL);
  await app.tap(app.t('Add to {meal}', { meal: app.say('Breakfast').toLowerCase() }));
  const tops = await page.locator('.way').evaluateAll((all) => all.map((x) => Math.round(x.getBoundingClientRect().top)));
  await expect(page.locator('.way')).toHaveCount(4);
  expect(new Set(tops).size).toBe(1);
  await app.looksRight('ways to add food, wide');
});
test('a big monitor is filled, and windows still fit in it', async ({ page, app }) => {
  await page.setViewportSize({ width: 1920, height: 940 });
  for (const route of ROUTES) {
    await app.open(route, REAL);
    await app.looksRight(`${route}, big monitor`);
    expect((await page.locator('.topbar').boundingBox())!.width, route).toBeGreaterThan(1500);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${route}: nothing to the side`).toBe(true);
  }
  await app.open('nutrition', REAL);
  await app.tap(app.t('Add to {meal}', { meal: app.say('Breakfast').toLowerCase() }));
  await page.locator('.way').first().click();
  await page.waitForTimeout(400);
  const box = (await page.locator('dialog').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(940);
});
test('after a choice in the story, its card stays clear of the bar', async ({ page, app }) => {
  await app.open('climb', REAL);
  await app.tap(app.t('Make your climber'));
  await app.tap(app.t('Start the story'));
  await page.locator('.choice').last().click();
  await page.waitForTimeout(600);
  const bar = (await page.locator('.topbar').boundingBox())!;
  expect((await page.locator('.story').boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  await app.looksRight('how it went, wide');
});
test('a computer screen is filled from side to side, with the month and the story kept on the left', async ({ page, app }) => {
  for (const route of ['today', 'nutrition', 'body', 'setup'] as const) {
    await app.open(route, REAL);
    const cards = await page.locator('main > .flow > :is(.card, .tile, .mosaic, .stack)').evaluateAll((all) => all.map((x) => x.getBoundingClientRect()).map((x) => [x.left, x.right]));
    expect(Math.min(...cards.map((x) => x[0]!)), route).toBeLessThan(60);
    expect(Math.max(...cards.map((x) => x[1]!)), route).toBeGreaterThan(1220);
  }
  for (const route of ['history', 'climb'] as const) {
    await app.open(route, REAL);
    const [aside, rest] = [(await page.locator('.aside').boundingBox())!, (await page.locator('.aside + .flow').boundingBox())!];
    expect(aside.x + aside.width, route).toBeLessThan(rest.x);
    expect(Math.abs(aside.y - rest.y), route).toBeLessThan(2);
  }
});
test('on a computer a section is one page, with no tabs', async ({ page, app }) => {
  for (const [route, parts] of [['strength', ['Strength', 'Stability', 'Cardio']], ['running', ['Strength', 'Stability']], ['sheet', ['Climb', 'Sheet']]] as const) {
    await app.open(route, REAL);
    await expect(page.locator('main > .tabs')).toHaveCount(0);
    for (const part of parts) await expect(page.locator('main').getByRole('heading', { name: app.say(part), exact: true })).toBeVisible();
  }
  await app.open('photos', REAL);
  await expect(page.locator('.shots').first()).toBeVisible();
  await expect(page.locator('.weight')).toBeVisible();
});
test('on a computer the maps lie side by side, and each keeps its own goal', async ({ page, app }) => {
  await app.open('climb');
  const maps = page.locator('.maps > section');
  await expect(maps).toHaveCount(2);
  const [a, b] = [(await maps.nth(0).boundingBox())!, (await maps.nth(1).boundingBox())!];
  expect(a.y).toBe(b.y);
  expect(a.x + a.width).toBeLessThan(b.x);
  const before = await maps.nth(0).locator('.map-title h2').textContent();
  await maps.nth(1).locator('.map-stop').last().click();
  await expect(maps.nth(1).locator('.map-stop').last()).toHaveAttribute('aria-pressed', 'true');
  await expect(maps.nth(0).locator('.map-title h2')).toHaveText(before!);
  await app.looksRight('the maps, wide');
});
test('on a computer the check-in is always open, and on a phone it folds', async ({ page, app }) => {
  await app.open('today', REAL);
  const done = page.getByRole('img', { name: app.t('Check-in complete') });
  const mood = page.getByRole('group', { name: app.t('Mood') });
  await expect(page.getByRole('button', { name: app.t('Done') })).toHaveCount(0);
  await expect(done).toHaveCount(0);
  await mood.getByRole('button').nth(2).click();
  await page.getByRole('group', { name: app.t('Stress') }).getByRole('button').first().click();
  await page.getByRole('group', { name: app.t('Energy') }).getByRole('button').nth(1).click();
  await expect(done).toBeVisible();
  await page.reload();
  await expect(mood.getByRole('button').nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(done).toBeVisible();
  await app.looksRight('Today, wide');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(done).toBeVisible();
  await expect(mood).toHaveCount(0);
});
test('on a computer Nutrition keeps its columns, with the week on the right', async ({ page, app }) => {
  const lefts = () => page.locator('.flow.three > .stack').evaluateAll((all) => all.map((e) => e.querySelectorAll('.card').length));
  await app.open('nutrition', REAL);
  expect(await lefts()).toEqual([0, 4, 2]);
  await expect(page.locator('.week-kcal > div')).toHaveCount(7);
  await expect(page.locator('.week-kcal b')).toHaveText(Array(7).fill('–'));
  await app.looksRight('Nutrition, wide, empty');
  await app.open('nutrition', new URL('http://localhost:4181/').href);
  expect(await lefts()).toEqual([0, 4, 2]);
  await expect(page.locator('.week-kcal b').last()).toHaveText(/\d/);
  await app.looksRight('Nutrition, wide');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.week-kcal')).toHaveCount(0);
});
test('with more maps open, arrows bring in the others', async ({ page, app }) => {
  await app.open('climb');
  await expect(page.locator('.maps > .swipe-at')).toHaveCount(0);
  // Seventy good days in a row open two more maps.
  await page.evaluate((from) => {
    const s = JSON.parse(localStorage.getItem('horizon.demo.v1')!);
    const last = Object.keys(s.days).sort().filter((d) => d < '2026-12-16').at(-1)!;
    const day = { ...s.days[last], waterMl: 3000, steps: 12000, care: ['morning', 'evening', 'meditation'], sleep: { ...(s.days[last].sleep ?? {}), from: '22:00', to: '07:00' }, mobility: ['birddog', 'stretch'] };
    for (let i = 0; i < 70; i++) s.days[new Date(Date.parse(from) + i * 86_400_000).toISOString().slice(0, 10)] = day;
    s.startedOn = from;
    localStorage.setItem('horizon.demo.v1', JSON.stringify(s));
  }, '2026-10-06');
  await page.reload();
  const names = page.locator('.maps > section > .between h2');
  await expect(page.locator('.maps > .swipe-at')).toBeVisible();
  const at = await names.allTextContents();
  await app.tap(app.t('Maps before'));
  await expect(names.last()).toHaveText(at[0]!);
  await app.tap(app.t('Maps after'));
  await expect(names).toHaveText(at);
  await app.looksRight('three maps, wide');
});
