import { expect, REAL, test, PICTURE } from './kit';

test('the water goal climbs, a second look keeps it, and undo gives it back', async ({ page, app }) => {
  await app.open('today', REAL);
  await app.tap('+250');
  expect(await app.altitude()).toBe(0);
  for (let i = 0; i < 4; i++) await app.tap('+750');
  const full = await app.altitude();
  expect(full).toBeGreaterThan(0);
  await page.reload();
  expect(await app.altitude()).toBe(full);
  for (let i = 0; i < 6; i++) await app.tap(app.t('Take back {n} ml', { n: 250 }));
  expect(await app.altitude()).toBe(0);
});
test('meds, care, check-in and caffeine', async ({ page, app }) => {
  await app.addMed('B12');
  const med = page.getByRole('button', { name: 'B12' });
  await med.click();
  await expect(med).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: app.say('Morning skincare') }).click();
  await app.tap(app.say('Sleepy', 'energy'));
  await app.tap(app.say('Headache'));
  const before = await app.altitude();
  expect(before).toBeGreaterThan(8);
  await app.tap(app.t('Add a can'));
  await expect(page.locator('.num', { hasText: /^80$/ })).toBeVisible();
  await app.tap(app.t('Take back a can'));
  await med.click();
  expect(await app.altitude()).toBeLessThan(before);
});
test('sleep is logged on its tile, once both times make sense', async ({ page, app }) => {
  await app.open('today', REAL);
  const cell = (name: string) => page.locator('.sleep').getByRole('button', { name: new RegExp(`^${name}`) });
  const bed = cell(app.t('Fell asleep'));
  const wake = cell(app.t('Woke up'));
  const roll = async (h: string, m: string) => {
    await page.getByRole('group', { name: app.t('Hours') }).getByRole('button', { name: h, exact: true }).click();
    await page.getByRole('group', { name: app.t('Minutes') }).getByRole('button', { name: m, exact: true }).click();
    await app.tap(app.t('Save'));
  };
  await bed.click();
  await roll('23', '15');
  await expect(page.locator('.sleep')).toContainText(app.t('Not yet'));
  await wake.click();
  await roll('23', '20');
  await expect(page.getByText(app.t('Check the times'))).toBeVisible();
  await wake.click();
  await page.getByRole('group', { name: app.t('Hours') }).evaluate((e) => { e.scrollTop = 6 * 48; });
  await page.getByRole('group', { name: app.t('Minutes') }).evaluate((e) => { e.scrollTop = 50 * 48; });
  await app.tap(app.t('Save'));
  await expect(page.getByText(app.lang === 'pt' ? '7h35' : '7h 35m')).toBeVisible();
  const great = page.getByRole('button', { name: app.say('Great', 'sleep') });
  await great.first().click();
  await expect(great.first()).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(bed).toHaveText('23:15');
  await expect(great.first()).toHaveAttribute('aria-pressed', 'true');
});
test('an empty night shows the goal, and a face alone logs it', async ({ page, app }) => {
  await app.open('today', REAL);
  const cells = page.locator('.sleep .cell');
  await expect(cells).toHaveText(['00:00', '08:00']);
  await app.looksRight('the night to aim for');
  expect(await app.altitude()).toBe(0);
  await page.getByRole('button', { name: app.say('Good', 'sleep'), exact: true }).first().click();
  await expect(page.locator('.sleep .aim')).toHaveCount(0);
  await expect(cells).toHaveText(['00:00', '08:00']);
  expect(await app.altitude()).toBeGreaterThan(0);
});
test('the plus of a meal opens the ways to add, and food goes to that meal', async ({ page, app }) => {
  await app.open('nutrition', REAL);
  for (const meal of ['Breakfast', 'Dinner'] as const) {
    await app.add('Saved', meal);
    await expect(page.getByRole('dialog').getByRole('button', { name: app.t('Add to {meal}', { meal: app.say(meal).toLowerCase() }) })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
  }
});
test('food from the table, a saved meal and an estimate', async ({ page, app }) => {
  await app.open('nutrition', REAL);
  const meal = app.say('Lunch').toLowerCase();
  await app.add('Search');
  await page.getByRole('searchbox').fill('feijao preto');
  await page.getByRole('button', { name: app.say('Black beans, cooked') }).click();
  await page.getByLabel(app.t('Grams'), { exact: true }).fill('200');
  await app.tap(app.t('Add to {meal}', { meal }));
  const beans = page.locator('.food', { hasText: app.say('Black beans, cooked') });
  await expect(beans.filter({ hasText: '154' })).toBeVisible();
  await app.add('Saved');
  await page.getByRole('button', { name: app.say('Usual lunch bowl') }).click();
  await app.tap(app.t('Add to {meal}', { meal }));
  const bowl = page.locator('.food', { hasText: app.say('Usual lunch bowl') });
  await expect(bowl).toBeVisible();
  await bowl.click();
  await app.tap(app.t('Remove from {meal}', { meal }));
  await expect(bowl).toHaveCount(0);
  await expect(beans.filter({ hasText: '154' })).toBeVisible();
  await beans.click();
  await page.getByLabel(app.t('Grams'), { exact: true }).fill('100');
  await app.tap(app.t('Save'));
  await expect(beans.filter({ hasText: '77' })).toBeVisible();
  await beans.click();
  await page.getByLabel(app.t('Grams'), { exact: true }).fill('200');
  await app.tap(app.t('Save'));
  await expect(beans.filter({ hasText: '154' })).toBeVisible();
  await app.add('AI Meal');
  await page.getByLabel(app.t('Describe the meal')).fill('100 g tapioca, 1 banana');
  await app.tap(app.t('Estimate'));
  await app.tap(app.t('Add to {meal}', { meal }));
  await expect(page.getByText('Tapioca')).toBeVisible();
});
test('strength: two exercises take turns, rest starts by itself, and two thirds make a session', async ({ page, app }) => {
  await app.open('strength', REAL);
  const box = page.getByRole('dialog');
  const done = (ex: string, n: number) => box.getByRole('button', { name: app.t('{x}, set {n} done', { x: app.say(ex), n }) });
  await page.getByRole('button', { name: new RegExp(`^${app.say('French Press')}`) }).click();
  const big = box.locator('.btn.main');
  await expect(big).toHaveText(`A${app.t('Set {n} done', { n: 1 })}`);
  await big.click();
  await expect(done('French Press', 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(big).toHaveText(`B${app.t('Set {n} done', { n: 1 })}`);
  await page.clock.runFor(5_000);
  await expect(box.getByRole('timer')).toContainText(/1:2\d/);
  await page.clock.runFor(88_000);
  await expect(box.getByRole('status')).toContainText(app.say('Pec Deck'));
  await big.click();
  await expect(done('Pec Deck', 1)).toHaveAttribute('aria-pressed', 'true');
  await box.getByLabel(app.t('{x}, set {n}, kilos', { x: app.say('French Press'), n: 2 })).fill('6,5');
  for (let i = 0; i < 4; i++) await big.click();
  // The last set opens the next card by itself, with the rest already counting.
  await expect(done('Close-Grip Pulldown', 1)).toHaveAttribute('aria-pressed', 'false');
  await expect(box.getByRole('timer')).toContainText(/1:(30|2\d)/);
  for (let i = 0; i < 6; i++) await big.click();
  await expect(done('Cable Curl', 1)).toHaveAttribute('aria-pressed', 'false');
  for (let i = 0; i < 4; i++) await big.click();
  await app.tap(app.t('Close'));
  await app.tab('Summit');
  await page.getByRole('button', { name: 'Fitz Roy' }).first().click();
  await expect(page.getByText(app.lang === 'pt' ? '1 de 10 sessões' : '1 of 10 sessions').first()).toBeVisible();
});
test('saturday play: one tap on a game, then what was played and for how long', async ({ page, app }) => {
  await app.open('running', REAL);
  const card = page.locator('.play');
  await card.getByRole('button', { name: 'Beat Saber' }).click();
  await page.getByLabel(app.t('Song')).fill('Crab Rave');
  await page.getByRole('dialog').getByRole('button', { name: 'Expert', exact: true }).click();
  await app.tap(app.t('Save'));
  await expect(card.locator('.finished')).toContainText('Crab Rave, Expert · 25 min');
  await expect(page.getByText('25 / 26 min')).toBeVisible();
  await expect(page.getByText(app.t('{n} of {m}', { n: 0, m: 4 }), { exact: true })).toBeVisible();
});
test('an exercise keeps a video and the machine numbers', async ({ page, app }) => {
  const open = async () => { await page.goto('about:blank'); await app.open('strength', REAL); await page.locator('.fold button').nth(1).click(); };
  await open();
  const box = page.getByRole('dialog');
  await box.getByRole('button', { name: app.t('How to'), exact: true }).click();
  await box.getByRole('button', { name: app.t('Change'), exact: true }).click();
  await box.getByPlaceholder(app.t('Paste a link')).fill('not a link');
  await box.getByRole('button', { name: app.t('Save'), exact: true }).click();
  await expect(box.getByRole('alert')).toBeVisible();
  await box.getByPlaceholder(app.t('Paste a link')).fill('youtu.be/dQw4w9WgXcQ');
  await box.getByRole('button', { name: app.t('Save'), exact: true }).click();
  await expect(box.getByRole('button', { name: app.t('Watch the video') })).toBeVisible();
  await box.getByRole('button', { name: app.t('Machine'), exact: true }).click();
  await expect(box.getByRole('button', { name: `A · ${app.say('Close-Grip Pulldown')}` })).toHaveAttribute('aria-pressed', 'true');
  await box.getByLabel(app.t('{x}, your setting', { x: app.say('Thigh pad') })).fill('3');
  await open();
  await box.getByRole('button', { name: app.t('Machine'), exact: true }).click();
  await expect(box.getByLabel(app.t('{x}, your setting', { x: app.say('Thigh pad') }))).toHaveValue('3');
});
test('stability: the morning moves first, then the stretches, each until it is done', async ({ page, app }) => {
  await app.open('stability', REAL);
  const card = page.locator('.one-move');
  // Counted moves are tapped, held ones time each side.
  const through = async (moves: number) => {
    await expect(page.locator('.dashes li')).toHaveCount(moves);
    for (let i = 0; i < moves; i++) for (let k = 0; k < 2; k++) {
      if (await card.getByRole('timer').count()) for (let side = 0; side < 2; side++) { await card.locator('.go').click(); await page.clock.runFor(46_000); }
      else await card.locator('.go').click();
    }
    await expect(page.locator('.dashes .on')).toHaveCount(moves);
    await expect(page.locator('main')).toContainText(app.t('All done for today'));
    await expect(page.locator('.week i.on')).toHaveCount(1);
  };
  await through(2);
  await app.looksRight('morning done');
  await app.tab('Today');
  await expect(page.getByRole('button', { name: new RegExp(app.t('Outlive moves')) }).getByRole('img', { name: app.t('session done') })).toBeVisible();
  await app.open('stability', REAL);
  const after = page.getByRole('button', { name: app.t('Stretches'), exact: true });
  await after.click();
  await through(6);
  await app.looksRight('stretches done');
});
test('stability: a held move times both sides, ticks its set, and the last set brings the next move', async ({ page, app }) => {
  await app.open('stability', REAL);
  await app.tap(app.t('Stretches'));
  const card = page.locator('.one-move');
  const go = card.locator('.go');
  await expect(card.locator('h2')).toHaveText(app.say('Doorway Chest Stretch'));
  await go.click();
  await page.clock.runFor(10_000);
  await go.click();
  await expect(card.getByRole('timer')).toHaveText('0:20');
  await go.click();
  await page.clock.runFor(21_000);
  await expect(card).toContainText(app.t('Set {n} of 2, side {m}', { n: 1, m: 2 }));
  await go.click();
  await page.clock.runFor(31_000);
  await expect(card).toContainText(app.t('Set {n} of 2, side {m}', { n: 2, m: 1 }));
  for (let side = 0; side < 2; side++) { await go.click(); await page.clock.runFor(31_000); }
  await expect(card.locator('h2')).toHaveText(app.say('Lat Stretch on a Post'));
});
test('running: a jog logged by hand fills the plan, and can be undone the same day', async ({ page, app }) => {
  await app.open('running', REAL);
  const done = page.locator('.swipe .finished');
  await page.locator('.run-next').first().getByRole('button', { name: app.t('Did it') }).click();
  await app.tap(app.t('More {x}', { x: app.t('Time').toLowerCase() }));
  await app.tap(app.t('Save'));
  await expect(done).toContainText(/26 min · 2[.,]\d km/);
  await app.tap(app.t('Past runs'));
  await expect(page.locator('dialog .finished')).toHaveCount(1);
  await expect(page.locator('dialog .finished button')).toHaveCount(0);
  await app.tap(app.t('Close'));
  await done.getByRole('button', { name: app.t('Undo') }).click();
  await expect(done).toHaveCount(0);
  expect(await app.altitude()).toBe(0);
});
test('running: the plan picks the machine of the hard day, runs only ask where', async ({ page, app }) => {
  await app.open('running', REAL);
  const hard = page.locator('.run-next').nth(2);
  await expect(hard).toContainText(app.say('Stairs'));
  await expect(hard).toContainText(/4 km\/h/);
  await hard.getByRole('button', { name: app.t('Change speeds') }).click();
  await app.tap(app.t('More {x}', { x: app.t('Push').toLowerCase() }));
  await app.tap(app.t('Done'));
  await expect(hard).toContainText(/4[.,]1 km\/h/);
  await expect(hard.getByRole('group', { name: app.t('Where') })).toHaveCount(0);
  const wed = page.locator('.run-next').nth(1);
  await wed.getByRole('button', { name: app.say('Street') }).click();
  await page.reload();
  await expect(wed.getByRole('button', { name: app.say('Street') })).toHaveAttribute('aria-pressed', 'true');
  await expect(wed.getByRole('group', { name: app.t('Where') }).getByRole('button')).toHaveCount(2);
  await hard.getByRole('button', { name: app.t('Did it') }).click();
  await app.tap(app.t('Save'));
  await expect(page.getByText('26 / 26 min')).toBeVisible();
});
test('running: the guided clock calls every change, survives a reload and fills the log', async ({ page, app }) => {
  await app.open('running', REAL);
  await page.locator('.run-next').first().getByRole('button', { name: app.t('Start') }).click();
  await expect(page.getByRole('timer')).toHaveText(/5:00|4:59/);
  await page.clock.runFor(301_000);
  await expect(page.locator('.run-now')).toContainText(`${app.t('Jog')} ${app.t('{n} of {m}', { n: 1, m: 6 })}`);
  await page.clock.runFor(30_000);
  await expect(page.locator('.run-now')).toContainText(`${app.t('Walk')} ${app.t('{n} of {m}', { n: 1, m: 6 })}`);
  await app.tap(app.t('Pause'));
  await page.reload();
  await expect(page.locator('.run-now')).toContainText(`${app.t('Walk')} ${app.t('{n} of {m}', { n: 1, m: 6 })}`);
  await app.tap(app.t('Continue'));
  await page.clock.runFor(30 * 60_000);
  await expect(page.locator('.run-now')).toContainText(app.t('Run done'));
  await app.looksRight('run done');
  await app.tap(app.t('Finish'));
  await expect(page.locator('.swipe .finished')).toBeVisible();
});
test('running: a part can be cut short, and an early finish keeps the minutes but not the tick', async ({ page, app }) => {
  await app.open('running', REAL);
  await page.locator('.run-next').first().getByRole('button', { name: app.t('Start') }).click();
  await page.clock.runFor(120_000);
  await app.tap(app.t('Go to {x} now', { x: app.t('Jog').toLowerCase() }));
  await expect(page.locator('.run-now')).toContainText(`${app.t('Jog')} ${app.t('{n} of {m}', { n: 1, m: 6 })}`);
  await expect(page.getByText(/^2:0\d /)).toBeVisible();
  await app.looksRight('run cut short');
  await app.tap(app.t('Finish'));
  await expect(page.locator('.swipe .finished')).toHaveCount(0);
  await expect(page.getByText('2 / 90 min')).toBeVisible();
  await expect(page.getByText('0 / 26 min')).toBeVisible();
});
test('weight and body assessment', async ({ page, app }) => {
  await app.open('setup', REAL);
  await page.getByRole('textbox', { name: app.t('Height') }).fill('170');
  await app.tab('Body');
  const n = (v: string) => (app.lang === 'pt' ? v.replace('.', ',') : v);
  await app.tap(new RegExp(`^${app.t('Log weight')}`));
  const field = page.getByLabel(app.t('Weight in kilos'));
  await expect(field).toBeFocused();
  await field.fill('650');
  await app.tap(app.t('More {x}', { x: '0.1 kg' }));
  await app.tap(app.t('Save'));
  await expect(page.getByText(n('65.1'), { exact: true })).toBeVisible();
  await page.locator('main input[type=file]').first().setInputFiles(PICTURE);
  for (const input of await page.locator('dialog input.cell').all()) await input.fill('20');
  await app.pickDay('1996-05-10', 1);
  await expect(page.getByText(app.t('%, from folds'))).toBeVisible();
  await app.tap(app.t('Save assessment'));
  await expect(page.getByText(app.t('No assessment yet'))).toHaveCount(0);
  await expect(page.locator('.trend .measures .line').filter({ hasText: app.t('BMI') })).toBeVisible();
});
test('the two speeds can be changed, and stay', async ({ page, app }) => {
  await app.open('running', REAL);
  const card = page.locator('.run-next').first();
  await card.getByRole('button', { name: app.t('Change speeds') }).click();
  for (let i = 0; i < 5; i++) await app.tap(app.t('More {x}', { x: app.t('Jog').toLowerCase() }));
  await app.tap(app.t('Done'));
  await expect(card).toContainText('8 km/h');
  await page.reload();
  await expect(card).toContainText('8 km/h');
});
test('one card has every body number, and one chart draws them together', async ({ page, app }) => {
  await app.open('body');
  const row = (name: 'Weight' | 'Body fat' | 'Lean mass' | 'BMI') => page.locator('.trend .measures .line').filter({ hasText: app.t(name) });
  for (const name of ['Weight', 'Body fat', 'Lean mass'] as const) await expect(row(name)).toContainText('kg');
  await expect(row('Body fat').locator('.change')).toHaveText(/^−\d/);
  await expect(page.locator('.trend .lines li')).toHaveCount(4);
  await expect(row('Lean mass').locator('.change')).toHaveText(/^\+[\d.,]+% · \+\d/);
  await expect(row('BMI')).toBeVisible();
  await expect(page.locator('.together .trend-line')).toHaveCount(4);
  const now = await row('Weight').textContent();
  const box = (await page.locator('.together').boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 80);
  await expect(row('Weight')).not.toHaveText(now!);
});
test('one body chart switches between weight, fat and lean', async ({ page, app }) => {
  await app.open('body');
  const card = page.locator('.trend');
  for (const [name, unit, at] of [['Weight', 'kg', 1], ['Body fat', '%', 2], ['Lean mass', 'kg', 3]] as const) {
    await card.getByRole('group', { name: app.t('Measure') }).getByRole('button').nth(at).click();
    await expect(card.getByRole('img', { name: new RegExp(`^${app.t(name)}\\.`) })).toBeVisible();
    await expect(card.locator('.change')).toContainText(unit);
    await expect(card.locator('.measures .line')).toHaveCount(1);
    if (name !== 'Weight') await expect(card.locator('.change')).toHaveText(/^[−+][\d.,]+% · [−+]?[\d.,]+ kg/);
  }
  await expect(page.locator('.spark')).toHaveCount(0);
});
test('the rest countdown stays in sight, in the popup and on every page', async ({ page, app }) => {
  await app.open('strength', REAL);
  await page.getByRole('button', { name: new RegExp(`^${app.say('French Press')}`) }).click();
  const box = page.getByRole('dialog');
  await box.locator('.btn.main').click();
  await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(box.getByRole('timer')).toBeInViewport();
  await box.getByRole('button', { name: app.t('How to') }).click();
  await expect(box.getByRole('timer')).toBeInViewport();
  await box.getByRole('button', { name: app.t('Close') }).click();
  await app.tap(app.say('Today'));
  const bar = page.locator('.rest-bar');
  await expect(bar).toContainText(/1:[12]\d/);
  await app.looksRight('rest bar');
  await page.clock.runFor(92_000);
  await expect(bar).toContainText(app.t('Rest is over'));
  await bar.getByRole('button', { name: app.t('Stop the rest') }).click();
  await expect(bar).toHaveCount(0);
});
test('water and caffeine buttons say what they add, and meds only show on their days', async ({ page, app }) => {
  await app.open('today');
  await expect(page.locator('.pour')).toHaveText(['+250', '+750', '+80']);
  await expect(page.getByText(app.t('Nothing to take today.'))).toHaveCount(0);
});
test('a forgotten session clock goes back to the last set, and stretching has its tick', async ({ page, app }) => {
  await app.open('strength', REAL);
  await app.tap(app.t('Session {x}, start', { x: '0:00' }));
  await page.clock.runFor(50 * 60_000);
  await page.locator('.fold button').first().click();
  await page.locator('dialog .set button').first().click();
  await app.tap(app.t('Close'));
  await page.clock.fastForward(170 * 60_000);
  await app.tap(app.t('Fix the time'));
  await app.looksRight('session time');
  const min = page.getByRole('dialog').getByLabel(app.t('Minutes'));
  const was = Number(await min.inputValue());
  await app.tap(app.t('Less {x}', { x: app.t('Time').toLowerCase() }));
  await expect(min).toHaveValue(String(was - 1));
  await min.fill('0');
  await app.tap(app.t('Less {x}', { x: app.t('Time').toLowerCase() }));
  await expect(min).toHaveValue('0');
  await app.tap(app.t('Up to your last set, {n} min', { n: 50 }));
  await app.tap(app.t('Save'));
  await app.looksRight('a session put right');
  const tile = page.locator('.tile:has(.hour)');
  await expect(tile).toContainText('50:00');
  await expect(tile).toContainText(app.t('Resume'));
});
test('the trend says which day its numbers are from, and keeps it once the finger lifts', async ({ page, app }) => {
  await app.open('body');
  const day = page.locator('.reading h3');
  const newest = await day.textContent();
  const chart = page.locator('svg.together');
  await chart.scrollIntoViewIfNeeded();
  const box = (await chart.boundingBox())!;
  const at = { pointerType: 'touch', clientX: box.x + 60, clientY: box.y + 80, bubbles: true };
  await chart.dispatchEvent('pointerdown', at);
  await chart.dispatchEvent('pointerout', at);
  await expect(day).not.toHaveText(newest!);
  await app.looksRight('a day of the trend');
  // The end of the lines is the newest day again.
  await chart.dispatchEvent('pointerdown', { ...at, clientX: box.x + box.width - 4 });
  await expect(day).toHaveText(newest!);
});
test('the range is a small list beside the legend', async ({ page, app }) => {
  await app.open('body');
  const range = page.locator('.trend .menu-btn');
  await range.click();
  await page.locator('.menu-list button').nth(2).click();
  await expect(page.locator('.menu-list')).toHaveCount(0);
  await expect(range).toHaveText(app.say('1Y'));
  await expect(page.locator('.lines li')).toHaveCount(4);
});
test('a pattern shows the two averages it compares', async ({ page, app }) => {
  await app.open('body');
  await expect(page.locator('.patterns .line').first()).toContainText(/\d+h ?\d+.*\d+h ?\d+.*\d+h ?\d+/);
});
test('fat and lean keep their colour when shown alone', async ({ page, app }) => {
  await app.open('body');
  const lines = page.locator('.trend .trend-line');
  const colours = await lines.evaluateAll((all) => all.map((l) => getComputedStyle(l).stroke));
  expect(new Set(colours).size).toBe(4);
  const measure = page.getByRole('group', { name: app.t('Measure') });
  for (const [i, name] of [app.t('Weight'), app.t('Fat'), app.t('Lean|short'), app.t('BMI')].entries()) {
    await measure.getByRole('button', { name }).click();
    await expect(lines).toHaveCSS('stroke', colours[i]!);
  }
});
test('the range list opens upwards when the bottom is near', async ({ page, app }) => {
  await app.open('body');
  const button = page.locator('.trend .menu-btn');
  const at = async (y: number) => { await button.evaluate((e, y) => scrollBy(0, e.getBoundingClientRect().top - y), y); await button.click(); };
  await at(640);
  await expect(page.locator('.menu-list.up')).toBeVisible();
  await app.looksRight('the list above');
  await button.click();
  await at(200);
  await expect(page.locator('.menu-list')).toBeVisible();
  await expect(page.locator('.menu-list.up')).toHaveCount(0);
});
