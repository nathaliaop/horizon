import { expect, ROUTES, test } from './kit';

/** What a person could notice after a tap: words, pressed buttons, drawings, the address, focus or the scroll. */
const look = () => {
  const root = document.querySelector('.app')!.cloneNode(true) as HTMLElement;
  return JSON.stringify([location.hash, Math.round(scrollY), root.outerHTML, document.querySelector('[data-mode]')?.getAttribute('data-mode')]);
};
for (const route of ROUTES) {
  test(`${route}: every tile answers a tap, and so does every button`, async ({ page, app, lang, mode }) => {
    test.skip(lang !== 'pt' || mode !== 'light', 'the same buttons exist in every language and theme');
    test.setTimeout(route === 'history' ? 240_000 : 90_000);
    await app.open(route);
    // A finished session and a buff are only read, never pressed.
    const dead = await page.evaluate(() => [...document.querySelectorAll('main .tile')].filter((e) => !e.matches('button') && !e.querySelector('button') && !e.querySelector('.finished') && !e.matches('.status')).map((e) => (e.textContent ?? '').slice(0, 40)));
    expect.soft(dead, 'tiles with nothing to tap').toEqual([]);
    const partly = await page.evaluate(() => [...document.querySelectorAll('main .tile:has(> .in button)')].filter((e) => !e.querySelector(':scope > .cover')).map((e) => (e.textContent ?? '').slice(0, 40)));
    expect.soft(route === 'setup' ? [] : partly, 'tiles where only the small buttons answer').toEqual([]);
    const count = await page.locator('.app button:enabled:visible').count();
    const silent: string[] = [];
    for (let i = 0; i < count; i++) {
      await page.evaluate(() => { localStorage.clear(); });
      await page.goto('about:blank');
      await app.open(route);
      const button = page.locator('.app button:enabled:visible').nth(i);
      const chosen = await button.evaluate((e) => e.getAttribute('aria-pressed') === 'true' && (!!e.closest('.seg, .faces, .month') || e.matches('[style*="absolute"], .map-stop, .tile, [style*="184px"]')));
      if (chosen) continue;
      const name = await button.evaluate((e) => e.getAttribute('aria-label') ?? (e.textContent || e.parentElement?.textContent) ?? '');
      const opensFile = page.waitForEvent('filechooser', { timeout: 1500 }).then(() => true, () => false);
      const saves = page.waitForEvent('download', { timeout: 1500 }).then(() => true, () => false);
      await button.scrollIntoViewIfNeeded();
      // The way to the screen you are on takes you back to its top.
      const way = await button.evaluate((e) => !!e.closest('nav, header'));
      if (way) await page.evaluate(() => scrollTo(0, 200));
      const before = await page.evaluate(look);
      await button.click({ timeout: 3000, ...(await button.evaluate((e) => e.matches('.cover')) ? { position: { x: 24, y: 24 } } : {}) });
      await page.clock.runFor(1200);
      if (way) await page.waitForFunction(() => scrollY < 200, null, { timeout: 1500 }).catch(() => undefined);
      // A smooth scroll takes real time, whatever the pretend clock says.
      if (before === await page.evaluate(look)) await page.waitForTimeout(600);
      if (before === await page.evaluate(look) && !(await opensFile) && !(await saves)) silent.push(name);
    }
    expect(silent, 'buttons that do nothing').toEqual([]);
  });
}
