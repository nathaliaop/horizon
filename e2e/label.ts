import type { Page } from '@playwright/test';

/** Thirteen digits, with the check digit worked out, as the black and white modules of a real label. */
const ean = (twelve: string) => {
  const code = twelve + ((10 - ([...twelve].reduce((n, d, i) => n + Number(d) * (i % 2 ? 3 : 1), 0) % 10)) % 10);
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const flip = (b: string) => b.replace(/./g, (x) => (x === '1' ? '0' : '1'));
  const G = L.map((b) => [...flip(b)].reverse().join(''));
  const sides = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'][Number(code[0])]!;
  const left = [...sides].map((s, i) => (s === 'L' ? L : G)[Number(code[i + 1])]).join('');
  const right = [...code.slice(7)].map((d) => flip(L[Number(d)]!)).join('');
  return { code, bars: `101${left}01010${right}101` };
};
export const KNOWN = ean('789100010011');
export const MISSING = ean('789100020022');
export const NO_NET = ean('789100030033');

export const photo = async (page: Page, bars: string | null, turned = false) => {
  const url = await page.evaluate(([b, side]) => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 900; const x = c.getContext('2d')!;
    x.fillStyle = '#cfc6b8'; x.fillRect(0, 0, 900, 900);
    if (side) { x.translate(900, 0); x.rotate(Math.PI / 2); }
    if (b) { x.fillStyle = '#fff'; x.fillRect(200, 300, 500, 260); x.fillStyle = '#151515'; [...b as string].forEach((m, i) => { if (m === '1') x.fillRect(260 + i * 4, 330, 4, 200); }); }
    return c.toDataURL('image/png');
  }, [bars, turned] as const);
  return { name: 'code.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1]!, 'base64') };
};
/** Stands in for the open food list. */
export const list = (page: Page) => page.route(/openfoodfacts\.org/, (r) => {
  const url = r.request().url();
  if (url.includes(KNOWN.code)) return r.fulfill({ json: { product: { product_name: 'Granola Teste', serving_quantity: 40, nutriments: { 'energy-kcal_100g': 400, proteins_100g: 10 } } } });
  return url.includes(MISSING.code) ? r.fulfill({ status: 404, json: {} }) : r.abort();
});
