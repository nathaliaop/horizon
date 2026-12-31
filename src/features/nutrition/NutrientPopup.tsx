import { num, say, t } from '@/i18n';
import { entriesOf, sumMacros } from '@/domain/nutrition';
import type { Macros } from '@/domain/types';
import { useHorizon } from '@/state/store';
import type { Tone } from '@/ui/art/scenes';
import { Detail } from '@/ui/Detail';

export type Nutrient = keyof Macros;
const NAME = { kcal: 'Calories', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', sugar: 'Added sugar' } as const satisfies Record<Nutrient, string>;
const TONE: Record<Nutrient, Tone> = { kcal: 'green', protein: 'coral', carbs: 'yellow', fat: 'aqua', sugar: 'pink' };

/** Where the number came from, food by food, biggest first. */
export const NutrientPopup = ({ of, onClose }: { of: Nutrient; onClose: () => void }) => {
  const { day } = useHorizon();
  const foods = entriesOf(day);
  const total = sumMacros(foods)[of];
  const goal = day.targets[of];
  const unit = of === 'kcal' ? 'kcal' : 'g';
  const parts = foods.map((f) => ({ key: f.id, name: say(f.name), v: f[of], approx: of === 'sugar' && f.approx })).sort((a, b) => b.v - a.v);
  const left = Math.round(goal - total);
  return (
    <Detail title={t(NAME[of])} tone={TONE[of]} value={num(Math.round(total))} unit={`/ ${num(goal)} ${unit}${parts.some((p) => p.approx && p.v >= 0.5) ? `, ${t('approx.')}` : ''}`} progress={total / goal} onClose={onClose}
      note={left > 0 ? t(of === 'protein' ? '{x} to go' : '{x} left today', { x: `${num(left)} ${unit}` }) : left < 0 ? t('{x} over your target', { x: `${num(-left)} ${unit}` }) : t('Goal reached')}
      rowsTitle={t('Where it came from')} empty={t('Nothing logged yet')}
      rows={parts.filter((p) => p.v >= 0.5).map((p) => ({ key: p.key, name: p.name, value: `${p.approx ? `${t('approx.')} ` : ''}${num(Math.round(p.v))} ${unit}`, share: p.v / total }))} />
  );
};
