import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const imports = (f: string) => [...readFileSync(f, 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1] ?? '');

test('the rules never reach for the screen, the browser or the network', () => {
  for (const f of files('src/domain')) {
    for (const from of imports(f)) expect(/^\.\.?\/(?!\.\.\/)|^(\.\.\/)+i18n$/.test(from), `${f} imports ${from}`).toBe(true);
    expect(readFileSync(f, 'utf8'), f).not.toMatch(/\b(window|document|localStorage)\.\w|\bfetch\(/);
  }
});

test('features never import each other', () => {
  for (const f of files('src/features')) {
    const own = f.split('/')[2];
    for (const from of imports(f)) {
      const other = /features\/([^/]+)/.exec(from)?.[1] ?? (from.startsWith('../') ? from.split('/')[1] : own);
      expect(other, `${f} imports ${from}`).toBe(own);
    }
  }
});

test('shared windows never reach into a feature', () => {
  for (const f of [...files('src/widgets'), ...files('src/ui')]) for (const from of imports(f)) expect(from, f).not.toMatch(/features\//);
});
