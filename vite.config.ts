import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Named one by one, so no secret of the server can ever end up in the app.
const shown = (name: string, mode: string) => JSON.stringify(mode === 'demo' ? '' : process.env[name]?.trim().replace(/\/$/, '') ?? '');

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  define: { __BUILT__: JSON.stringify(new Date().toISOString()), __SUPABASE_URL__: shown('SUPABASE_URL', mode), __SUPABASE_KEY__: shown('SUPABASE_PUBLISHABLE_KEY', mode) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2022',
    // A new name for every build, so no browser keeps showing yesterday's version.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: { include: ['src/domain/**', 'src/i18n/**'], reporter: ['text'], thresholds: { statements: 95, functions: 95, branches: 85, lines: 95 } },
  },
}));
