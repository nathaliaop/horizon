import { defineConfig, devices } from '@playwright/test';
import type { Setup } from './e2e/kit';

const phone = { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 };
const setups: Setup[] = [{ lang: 'pt', mode: 'light' }, { lang: 'pt', mode: 'dark' }, { lang: 'en', mode: 'light' }, { lang: 'en', mode: 'dark' }];

/** Every test runs four times: Portuguese and English, light and dark. */
export default defineConfig<Setup>({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 30_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4181/', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: setups.map((s) => ({
    name: `${s.lang}-${s.mode}`,
    use: { ...phone, ...s, locale: s.lang === 'pt' ? 'pt-BR' : 'en-US', colorScheme: s.mode, timezoneId: 'America/Sao_Paulo' },
  })),
  webServer: { command: 'node e2e/serve.mjs', url: 'http://localhost:4182/', reuseExistingServer: !process.env.CI },
});
