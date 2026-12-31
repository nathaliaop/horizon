import type { Macros, Micros } from '@/domain/types';

export interface Product { name: string; brand: string; portion: number; per100: Macros; micros?: Micros }
export type Lookup = { ok: true; product: Product } | { ok: false; why: 'unknown' | 'offline' };

const n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export const lookupCode = async (code: string): Promise<Lookup> => {
  try {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,serving_quantity,nutriments`);
    if (res.status === 404) return { ok: false, why: 'unknown' };
    if (!res.ok) return { ok: false, why: 'offline' };
    const { product: p } = (await res.json()) as { product?: { product_name?: string; brands?: string; serving_quantity?: unknown; nutriments?: Record<string, unknown> } };
    const m = p?.nutriments;
    if (!p?.product_name || !m || m['energy-kcal_100g'] === undefined) return { ok: false, why: 'unknown' };
    return { ok: true, product: {
      name: p.product_name, brand: p.brands?.split(',')[0]?.trim() ?? '', portion: n(p.serving_quantity) || 100,
      per100: { kcal: n(m['energy-kcal_100g']), protein: n(m.proteins_100g), carbs: n(m.carbohydrates_100g), fat: n(m.fat_100g), sugar: n(m['added-sugars_100g'] ?? m.sugars_100g) },
      // Open Food Facts gives everything in grams, and often leaves these three out.
      ...(m.fiber_100g !== undefined || m.calcium_100g !== undefined || m.iron_100g !== undefined ? { micros: { fibre: n(m.fiber_100g), calcium: n(m.calcium_100g) * 1000, iron: n(m.iron_100g) * 1000 } } : {}),
    } };
  } catch { return { ok: false, why: 'offline' }; }
};
