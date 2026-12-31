import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { expect, test } from './kit';

const LOGIN = 'http://localhost:4183/';
const pass = `h.${Buffer.from(JSON.stringify({ amr: [{ method: 'oauth' }], exp: 4_000_000_000 })).toString('base64url')}.s`;
const signedIn = (page: Page) => page.addInitScript((token) => {
  if (sessionStorage.getItem('put')) return;
  sessionStorage.setItem('put', '1');
  localStorage.setItem('horizon.auth', JSON.stringify({ access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4_000_000_000, user: { id: '1', email: 'owner@example.com' } }));
}, pass);
interface Cloud { version: number; data: Record<string, any> | null; status: number; offline?: boolean }
/** The server of the app, in the memory of the test. */
const server = async (page: Page, start: Partial<Cloud> = {}): Promise<Cloud> => {
  const cloud: Cloud = { version: 0, data: null, status: 200, ...start };
  await page.route('**/api/save', async (route) => {
    if (cloud.offline) return route.abort();
    if (cloud.status !== 200) return route.fulfill({ status: cloud.status, json: {} });
    expect(route.request().headers().authorization).toBe(`Bearer ${pass}`);
    if (route.request().method() === 'GET') return route.fulfill({ json: { version: cloud.version, data: cloud.data } });
    const { base, data } = route.request().postDataJSON();
    if (base !== cloud.version) return route.fulfill({ status: 409, json: { version: cloud.version, data: cloud.data } });
    cloud.version += 1; cloud.data = data;
    return route.fulfill({ json: { version: cloud.version } });
  });
  await page.route('**/api/watch', (route) => route.fulfill({ json: { paired: false, at: null, data: null } }));
  await page.route('**/api/ahead', (route) => route.fulfill({ json: { paired: false, said: [], pushKey: '', phones: [] } }));
  await page.route('**/fake/auth/v1/**', (route) => route.fulfill({ json: {} }));
  return cloud;
};
const today = (c: Cloud) => c.data?.days['2026-12-16'];

/** What the server sends only to the owner. Invented, like everything in these tests. */
const mine = {
  names: { Jack: 'Zeca', Lucas: 'Zeca' }, care: { morning: 'Prime · Segunda' }, race: 'Zeca 18',
  why: { title: 'Because yes', lead: 'At {n} kg.', parts: [{ icon: 'sun', name: 'First', text: 'Second' }], tip: { name: 'Third', text: 'Fourth' } }, words: {},
};
test('a guest has the whole app, kept on this device, and finds the login in Settings', async ({ page, app }) => {
  const cloud = await server(page);
  await app.open('today', LOGIN);
  await app.tap('+250');
  await expect(page.locator('main')).toContainText(app.t('Nothing here yet'));
  await page.clock.runFor(5000);
  await page.reload();
  await expect(page.locator('.water .num')).toHaveText('250');
  expect(cloud.version).toBe(0);
  await app.tab('Body');
  await expect(page.locator('.to-goal')).toHaveText(app.t('Set a goal'));
  await app.looksRight('body of a guest');
  await app.open('about', LOGIN);
  await expect(page.locator('.parts')).toHaveCount(1);
  await app.open('running', LOGIN);
  await expect(page.locator('main .tile').first()).toContainText(`${app.t('Your race')}, 18 km`);
  await expect(page.locator('main .tile').first()).toContainText(app.t('Tap to set the date'));
  await app.open('setup', LOGIN);
  await expect(page.getByText(app.t('Backup by email'))).toHaveCount(0);
  await app.looksRight('settings of a guest');
  await app.tap(app.t('Sign in'));
  await expect(page.locator('h1')).toHaveText(app.t('Sign in'));
  await app.looksRight('login');
  await page.setViewportSize({ width: 320, height: 700 });
  await app.looksRight('login, narrow');
  await page.getByLabel(app.t('Your email')).fill('owner@example.com');
  const asked = page.waitForRequest('**/auth/v1/otp**');
  await app.tap(app.t('Email me a link'));
  expect((await asked).postDataJSON()).toMatchObject({ email: 'owner@example.com' });
  await expect(page.getByRole('status')).toHaveText(app.t('Link sent. Open it on this device, in this browser.'));
  const google = page.waitForRequest('**/auth/v1/authorize**');
  await app.tap(app.t('Continue with Google'));
  expect(new URL((await google).url()).searchParams.get('provider')).toBe('google');
});
test('Settings says when the server has not what is only for the owner, or cannot read it', async ({ page, app }) => {
  await signedIn(page);
  await server(page);
  let mineIs = 'missing';
  await page.route('**/api/save', async (route) => (route.request().method() === 'GET' ? route.fulfill({ json: { version: 0, data: null, mine: null, mineIs } }) : route.fallback()));
  const name = app.t('Your own names and texts');
  await app.open('setup', LOGIN);
  await expect(page.getByText(app.t('The server has no {x}', { x: 'ADMIN_JSON' }))).toBeVisible();
  mineIs = 'unreadable';
  await page.reload();
  await expect(page.getByText(app.t('The server cannot read {x}', { x: 'ADMIN_JSON' }))).toBeVisible();
  await app.looksRight('settings without what is hers');
  mineIs = 'ok';
  await page.reload();
  await expect(page.getByText(app.t('Backup by email'))).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
});
test('another account stays outside and can go on as a guest, and an error leaves the address', async ({ page, app }) => {
  await signedIn(page);
  await server(page, { status: 403 });
  await page.goto(LOGIN);
  await expect(page.getByRole('alert')).toHaveText(app.t('This account cannot open this horizon.'));
  await expect(page.getByRole('navigation')).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.getItem('horizon.auth'), localStorage.getItem('horizon.owner'), localStorage.getItem('horizon.mine')])).toEqual([null, null, null]);
  await app.looksRight('refused');
  await page.goto(`${LOGIN}?error=access_denied&error_code=x`);
  await expect(page.getByRole('alert')).toHaveText(app.t('That did not work. Try again.'));
  expect(page.url()).toBe(LOGIN);
  await app.tap(app.t('Use without an account'));
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.locator('.water .num')).toHaveText('0');
});
test('what a guest writes and what the owner writes never meet, and only the owner gets what is hers', async ({ page, app }) => {
  const cloud = await server(page);
  await page.route('**/api/save', async (route) => (route.request().method() === 'GET' ? route.fulfill({ json: { version: cloud.version, data: cloud.data, mine } }) : route.fallback()));
  await app.open('today', LOGIN);
  await app.tap('+750');
  await expect(page.locator('main')).not.toContainText('Prime · Segunda');
  await signedIn(page);
  await page.reload();
  const water = page.locator('.water .num');
  await expect(water).toHaveText('0');
  await expect(page.locator('main')).toContainText('Prime · Segunda');
  await app.tap('+250');
  await page.clock.runFor(5000);
  await expect.poll(() => today(cloud)?.waterMl).toBe(250);
  await app.tap(app.t('How it works'));
  await expect(page.getByRole('heading', { name: 'Because yes' })).toBeVisible();
  await app.open('running', LOGIN);
  await expect(page.locator('main .tile').first()).toContainText('Zeca 18, 18 km');
  // It is all there without internet too.
  cloud.offline = true;
  await app.open('climb', LOGIN);
  await page.reload();
  await app.tap(app.t('Make your climber'));
  await app.tap(app.t('Start the story'));
  await expect(page.locator('main')).toContainText('Zeca');
  await expect(page.locator('main')).not.toContainText(app.say('Jack'));
  cloud.offline = false;
  await app.open('setup', LOGIN);
  await app.tap(app.t('Sign out'));
  await expect(page.getByText(app.t('Using without an account'))).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('horizon.mine'))).toBeNull();
  await app.tab('Today');
  await expect(water).toHaveText('750');
  await expect(page.locator('main')).not.toContainText('Prime · Segunda');
});
test('a session that ends asks to sign in again, instead of showing an empty app', async ({ page, app }) => {
  await signedIn(page);
  const cloud = await server(page);
  await app.open('today', LOGIN);
  await expect.poll(() => cloud.version).toBeGreaterThan(0);
  cloud.status = 401;
  await page.reload();
  await expect(page.getByRole('alert')).toHaveText(app.t('Your session ended. Sign in to see your days again.'));
  await app.looksRight('session ended');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  // The pass still in the browser works again, and the days are where they were.
  cloud.status = 200;
  await page.reload();
  await expect(page.getByRole('navigation')).toBeVisible();
});
test('the days go up, come back joined with another device, and wait for internet', async ({ page, app }) => {
  await signedIn(page);
  const cloud = await server(page);
  await app.open('today', LOGIN);
  await expect.poll(() => cloud.version).toBeGreaterThan(0);
  const water = async () => { await app.tap('+250'); await page.clock.runFor(5000); };
  await water();
  await expect.poll(() => today(cloud)?.waterMl).toBe(250);
  // Another device writes down the weight in the meantime.
  cloud.data = structuredClone(cloud.data!); today(cloud).weightKg = 70; cloud.version += 1;
  await water();
  await expect.poll(() => [today(cloud)?.waterMl, today(cloud)?.weightKg]).toEqual([500, 70]);
  cloud.offline = true;
  await water();
  await app.open('setup', LOGIN);
  await expect(page.locator('main')).toContainText(app.t('Waiting to save to the cloud'));
  await app.looksRight('account, behind');
  // Without internet the app still opens.
  await page.reload();
  await expect(page.locator('main')).toContainText(app.t('Waiting to save to the cloud'));
  cloud.offline = false;
  await app.tap(app.t('Try again'));
  await expect(page.locator('main')).toContainText(app.t('Saved in the cloud'));
  await expect.poll(() => [today(cloud)?.waterMl, today(cloud)?.weightKg]).toEqual([750, 70]);
  await app.looksRight('account');
  await app.tap(app.t('Sign out'));
  await expect(page.getByText(app.t('Using without an account'))).toBeVisible();
  await page.reload();
  await expect(page.getByText(app.t('Using without an account'))).toBeVisible();
});
test('a new device takes what the cloud has', async ({ page, app }) => {
  await signedIn(page);
  const cloud = await server(page);
  await app.open('today', LOGIN);
  await expect.poll(() => cloud.version).toBeGreaterThan(0);
  await app.tap('+250');
  await page.clock.runFor(5000);
  await expect.poll(() => today(cloud)?.waterMl).toBe(250);
  cloud.data = structuredClone(cloud.data!); today(cloud).waterMl = 1750; cloud.data!.targets.kcal = 2222; cloud.version += 1;
  await page.evaluate(() => { for (const k of ['horizon.save.v1', 'horizon.synced', 'horizon.owner']) localStorage.removeItem(k); });
  await page.reload();
  await expect(page.locator('main')).toContainText(app.lang === 'pt' ? '1.750' : '1,750');
  expect(cloud.data!.targets.kcal).toBe(2222);
});
test('photos go to the cloud, reach another device and leave both', async ({ page, app }) => {
  await signedIn(page);
  await server(page);
  const files = new Map<string, Buffer>();
  const gone: string[] = [];
  let down = false;
  await page.route('**/api/photos', (route) => {
    if (down) return route.abort();
    const { act, name, to, id } = route.request().postDataJSON();
    if (act === 'up') return route.fulfill({ json: { url: `/object/upload/sign/photos/shots/${name}?token=t` } });
    if (act === 'down') return route.fulfill({ json: { url: `/object/sign/photos/shots/${name}?token=t` } });
    if (act === 'move') { files.set(to, files.get(name)!); files.delete(name); }
    if (act === 'remove') { if (!gone.includes(id)) gone.push(id); for (const n of files.keys()) if (n.endsWith(id)) files.delete(n); }
    return route.fulfill({ json: { shots: [...files.keys()], gone } });
  });
  const picture = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.route('**/fake/storage/v1/**', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1)!;
    if (route.request().method() === 'PUT') { expect(route.request().headers()['content-type']).toContain('multipart/form-data'); files.set(name, picture); return route.fulfill({ json: { Key: name } }); }
    return route.fulfill({ body: files.get(name)!, contentType: 'image/png' });
  });
  await app.open('photos', LOGIN);
  const main = page.locator('main');
  const shown = page.locator('.shots img');
  const add = async () => { await page.getByLabel(app.t('Add photos')).setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: picture }); await app.tap(app.t('Save')); };
  down = true;
  await add();
  await expect(shown).toHaveCount(1);
  await expect(main).toContainText(app.t('only on this phone'));
  down = false;
  await page.reload();
  await expect(main).not.toContainText(app.t('only on this phone'));
  expect([...files.keys()][0]).toMatch(/^2026-12-16_front_/);
  await app.looksRight('photos in the cloud');
  await page.locator('button.shot').click();
  await app.pickDay('2026-01-05');
  await app.tap(app.t('Save'));
  await expect.poll(() => [...files.keys()].map((n) => n.slice(0, 10))).toEqual(['2026-01-05']);
  await page.locator('button.shot').click();
  await page.locator('dialog').getByRole('button', { name: app.t('Right|body'), exact: true }).click();
  await app.tap(app.t('Save'));
  await expect(shown).toHaveCount(0);
  await expect.poll(() => [...files.keys()].map((n) => n.slice(0, 16))).toEqual(['2026-01-05_right']);
  await main.getByRole('button', { name: app.t('Right|body'), exact: true }).click();
  await page.locator('button.shot').click();
  await page.locator('dialog').getByRole('button', { name: app.t('Front'), exact: true }).click();
  await app.tap(app.t('Save'));
  await expect.poll(() => [...files.keys()].map((n) => n.slice(0, 16))).toEqual(['2026-01-05_front']);
  // A new device: nothing here, the photo comes down with its date.
  const forget = () => page.evaluate(() => new Promise<void>((ok, no) => { const ask = indexedDB.open('horizon.photos'); ask.onerror = () => no(ask.error); ask.onsuccess = () => { const tx = ask.result.transaction('shots', 'readwrite'); tx.objectStore('shots').clear(); tx.oncomplete = () => { ask.result.close(); ok(); }; }; }));
  await forget();
  await page.reload();
  await expect(shown).toHaveCount(1);
  // The cloud losing the file is not a removal: it goes up again.
  files.clear();
  await page.reload();
  await expect.poll(() => files.size).toBe(1);
  await expect(shown).toHaveCount(1);
  // Removed without internet: the cloud hears about it later.
  down = true;
  await page.locator('button.shot').click();
  await app.tap(app.t('Remove'));
  await expect(shown).toHaveCount(0);
  down = false;
  await page.reload();
  await expect.poll(() => [files.size, gone.length]).toEqual([0, 1]);
  // Removed on another device.
  await add();
  await expect.poll(() => files.size).toBe(1);
  gone.push([...files.keys()][0]!.split('_')[2]!); files.clear();
  await page.reload();
  await expect(shown).toHaveCount(0);
  // Undo brings it back here and in the cloud, which never takes a removed name again.
  await add();
  await expect(main).not.toContainText(app.t('only on this phone'));
  await page.locator('button.shot').click();
  await app.tap(app.t('Remove'));
  await app.tap(app.t('Undo'));
  await expect(shown).toHaveCount(1);
  await expect(main).not.toContainText(app.t('only on this phone'));
  await expect.poll(() => [files.size, gone.length]).toEqual([1, 3]);
  expect(gone).not.toContain([...files.keys()][0]!.split('_')[2]);
});
test('the watch app is connected, fills the day, and can be let go', async ({ page, app }) => {
  await signedIn(page);
  const cloud = await server(page);
  const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m).getTime();
  const data = { sleeps: [{ id: 's', start: at(15, 23, 10), end: at(16, 6, 40) }], workouts: [], steps: [{ date: '2026-12-16', count: 6543 }], weights: [{ at: at(16, 7), kg: 66.42 }] };
  let paired = false;
  await page.route('**/api/watch', (route) => {
    if (route.request().method() === 'POST') { paired = route.request().postDataJSON().act === 'pair'; return route.fulfill({ json: { key: 'hw_x' } }); }
    return route.fulfill({ json: { paired, at: paired ? new Date(at(16, 9)).toISOString() : null, data: paired ? data : null } });
  });
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Android' }));
  await app.open('setup', LOGIN);
  const card = page.locator('.card', { hasText: app.t('Sleep, steps and weight') });
  await expect(card).toContainText(app.t('Needs the horizon app from Google Play'));
  await app.looksRight('watch not connected');
  await card.getByRole('button', { name: app.t('Connect') }).first().click();
  await expect(card).toContainText(app.t('Waiting for the first data'));
  // Connect also calls the phone app, and that can still be cutting off the reload.
  await expect(() => page.reload()).toPass();
  await expect(card.getByRole('button', { name: app.t('Disconnect') })).toBeVisible();
  await app.looksRight('watch connected');
  await page.clock.runFor(5000);
  await expect.poll(() => [today(cloud)?.steps, today(cloud)?.sleep?.watch]).toEqual([6543, true]);
  expect(today(cloud)).toMatchObject({ weightKg: 66.4, watchKg: 66.4 });
  await card.getByRole('button', { name: app.t('Disconnect') }).click();
  await expect(card).toContainText(app.t('Needs the horizon app from Google Play'));
});
test('a newer phone app shows as a dot on the gear, until it is in', async ({ page, app }) => {
  await signedIn(page);
  await server(page);
  const data: { sleeps: []; workouts: []; phone?: number } = { sleeps: [], workouts: [] };
  await page.route('**/api/watch', (route) => route.fulfill({ json: { paired: true, at: new Date(2026, 11, 16, 9).toISOString(), data } }));
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Android' }));
  await app.open('today', LOGIN);
  const gear = page.getByRole('button', { name: app.t('Settings'), exact: true });
  await expect(gear).toHaveAttribute('aria-description', app.t('An update is out'));
  await app.looksRight('dot on the gear');
  await gear.click();
  const line = page.locator('.line').first();
  await expect(line).toContainText(app.t('Update the horizon app'));
  await expect(line.getByRole('button', { name: 'Google Play' })).toBeVisible();
  await app.looksRight('update waiting');
  // The new one opens horizon with its version, and the address is clean again.
  await page.goto(`${LOGIN}#phone=1`);
  await page.reload();
  await expect(gear).toBeVisible();
  await expect(gear).not.toHaveAttribute('aria-description');
  expect(new URL(page.url()).hash).not.toContain('phone');
});
test('the app on the watch gets in with a code, and what is tapped there is written down once', async ({ page, app }) => {
  const cloud = await server(page);
  await signedIn(page);
  const ahead = { paired: false, said: [] as unknown[], pushKey: '', phones: [] };
  const plans: { days: Record<string, { water: number }>; taken: string[] }[] = [];
  await page.route('**/api/ahead', (route) => {
    const body = route.request().postDataJSON();
    if (route.request().method() === 'PUT') { plans.push(body); ahead.said = []; return route.fulfill({ json: {} }); }
    if (route.request().method() === 'POST') { ahead.paired = false; return route.fulfill({ json: { code: '042917' } }); }
    return route.fulfill({ json: ahead });
  });
  await app.open('setup', LOGIN);
  const line = page.locator('.line', { hasText: app.t('App on the watch') });
  await line.getByRole('button', { name: app.t('Connect') }).click();
  await expect(line).toContainText(app.t('Type {code} on the watch', { code: '042 917' }));
  await app.looksRight('code for the watch');
  ahead.paired = true;
  ahead.said = [{ id: 'tap-1', date: '2026-12-16', what: 'water', ml: 750 }];
  await page.reload();
  await expect(line).toContainText(app.t('Connected'));
  await expect.poll(() => today(cloud)).toMatchObject({ waterMl: 750 });
  expect(plans[0]).toMatchObject({ taken: ['tap-1'], days: { '2026-12-16': { water: 750 } } });
  // The same tap told again adds nothing.
  ahead.said = [{ id: 'tap-1', date: '2026-12-16', what: 'water', ml: 750 }];
  const before = plans.length;
  await page.reload();
  await expect.poll(() => plans.length).toBeGreaterThan(before);
  expect(plans.at(-1)!.days['2026-12-16']!.water).toBe(750);
  await line.getByRole('button', { name: app.t('Disconnect') }).click();
  await expect(line.getByRole('button', { name: app.t('Connect') })).toBeVisible();
});
test('the reminder test says where it stopped', async ({ page, app }) => {
  await server(page);
  await signedIn(page);
  await page.addInitScript(() => { Object.defineProperty(Notification, 'permission', { get: () => 'granted' }); ServiceWorkerRegistration.prototype.showNotification = async () => undefined; });
  let answer = { phones: 1, sent: 1, stuck: false };
  await page.route('**/api/ahead', (route) => route.fulfill({ json: route.request().method() === 'POST' ? answer : { paired: false, said: [], pushKey: '', phones: [] } }));
  await app.open('setup', LOGIN);
  const says = async (text: Parameters<typeof app.t>[0]) => { await page.getByRole('button', { name: app.t('Test'), exact: true }).click(); await expect(page.getByText(app.t(text))).toBeVisible(); };
  await says('Sent by the server. It should show up within seconds');
  answer = { phones: 1, sent: 1, stuck: true };
  await says('Sent, but the clock in Supabase is not calling the server, so reminders do not leave on time');
  answer = { phones: 0, sent: 0, stuck: false };
  await says('The server does not know this phone. Turn notifications off and on in the phone settings, then test again');
  await app.looksRight('reminder test');
});
test('goes back to a daily copy, and what was there first is saved', async ({ page, app }) => {
  await signedIn(page);
  const cloud = await server(page);
  let list: { id: number; at: string; counts: object | null }[] | null = null;
  let then: unknown = null;
  let before = 0;
  await page.route('**/api/copies**', (route) => {
    if (!list) return route.fulfill({ status: 502, json: {} });
    if (route.request().url().endsWith('?id=1')) return route.fulfill({ json: { data: then } });
    if (route.request().method() === 'GET') return route.fulfill({ json: { copies: list } });
    expect(route.request().postDataJSON()).toEqual({ id: 1 });
    before = today(cloud).waterMl;
    return route.fulfill({ json: { data: then } });
  });
  await app.open('today', LOGIN);
  await app.tap('+250');
  await page.clock.runFor(5000);
  await expect.poll(() => today(cloud)?.waterMl).toBe(250);
  then = structuredClone(cloud.data);
  await app.tap('+750');
  await app.open('setup', LOGIN);
  const see = () => app.tap(app.t('Restore'));
  await see();
  await expect(page.locator('dialog')).toContainText(app.t('The server did not answer. Try again in a moment'));
  await app.looksRight('copies, no answer');
  list = [];
  await app.tap(app.t('Try again'));
  await expect(page.locator('dialog')).toContainText(app.t('There are no daily copies yet. The first one is made tomorrow morning.'));
  await app.tap(app.t('Close'));
  list = Array.from({ length: 14 }, (_, i) => ({ id: 14 - i, at: new Date(Date.UTC(2026, 11, 16 - i, 9, 5)).toISOString(), counts: i === 13 ? { days: 1, meals: 1, lifts: 1 } : i === 12 ? null : { days: 340 - i, meals: 1208 - i, lifts: 164 } }));
  await see();
  await expect(page.locator('dialog .line')).toHaveCount(14);
  await app.looksRight('copies');
  await page.locator('dialog .line').last().getByRole('button').click();
  await app.looksRight('going back to a copy');
  await expect(page.locator('dialog')).toContainText(`${app.t('1 day')}, ${app.t('1 meal')}, ${app.t('1 workout')}`);
  const saving = page.waitForEvent('download');
  await app.tap(app.t('Save it as a file'));
  expect((await saving).suggestedFilename()).toBe('horizon-2026-12-03.json');
  const file = await (await saving).path();
  await app.tap(app.t('Restore'));
  await expect(page.getByRole('status')).toBeVisible();
  await expect.poll(() => today(cloud)?.waterMl).toBe(250);
  expect(before).toBe(1000);
  await app.looksRight('went back to a copy');
  await app.tap(app.t('Close'));
  await app.tab('Today');
  await expect(page.locator('.water .num')).toHaveText('250');
  // The same copy, as a file, from the same window. The history of this device stays.
  await app.tap('+750');
  await app.open('setup', LOGIN);
  await see();
  const choosing = page.waitForEvent('filechooser');
  await app.tap(app.t('Choose a file'));
  await (await choosing).setFiles(file);
  await expect(page.getByText(app.t('Backup restored'))).toBeVisible();
  await app.tab('Today');
  await expect(page.locator('.water .num')).toHaveText('250');
  await app.open('setup', LOGIN);
  const all = page.waitForEvent('download');
  await app.tap(app.t('Export'));
  expect(JSON.parse(await readFile(await (await all).path(), 'utf8')).history.length).toBeGreaterThan(2);
});
