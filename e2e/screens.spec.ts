import AxeBuilder from '@axe-core/playwright';
import { expect, REAL, ROUTES, test } from './kit';

for (const route of ROUTES) {
  test(`${route} reads and fits on every width`, async ({ page, app, lang, mode }) => {
    for (const width of [390, 340, 1200]) {
      await page.setViewportSize({ width, height: 844 });
      await app.open(route);
      await app.looksRight(`${route} at ${width}`);
    }
    await expect(page.locator('html')).toHaveAttribute('lang', lang === 'pt' ? 'pt-BR' : 'en');
    await expect(page.locator('[data-mode]')).toHaveAttribute('data-mode', mode);
  });
  test(`${route} works on day one`, async ({ page, app }) => {
    await page.setViewportSize({ width: 340, height: 844 });
    await app.open(route, REAL);
    await app.looksRight(`${route}, empty`);
  });
  test(`${route} is accessible`, async ({ page, app }) => {
    await app.open(route);
    await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? ''}`))).toEqual([]);
  });
}
