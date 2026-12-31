import { loose, say, t } from '@/i18n';
import type { FoodEntry, Macros, MealName } from '@/domain/types';
import { Btn, Card, Num } from '@/ui/kit';

/** What every way of adding food receives. */
export interface AddProps { meal: MealName; onAdd: (items: Omit<FoodEntry, 'id'>[]) => void; onClose: () => void }
const g1 = (n: number) => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n));

/** The meal was picked before this window opened, so the button only has to name it. */
export const AddTo = ({ meal, disabled, onClick }: { meal: MealName; disabled?: boolean; onClick: () => void }) => (
  <Btn kind="main" big disabled={disabled} onClick={onClick}>{t('Add to {meal}', { meal: say(meal).toLowerCase() })}</Btn>
);
export const Portion = ({ name, macros, approx, grams, onGrams }: { name: string; macros: Macros; /** The sugar is an estimate. */ approx?: true | undefined; grams: number; onGrams: (g: number) => void }) => (
  <Card tone="green">
    <div className="row" style={{ alignItems: 'flex-start' }}>
      <span className="grow"><b style={{ display: 'block' }}>{name}</b><Num size={46}>{Math.round(macros.kcal)}</Num> <b>kcal</b></span>
      <span style={{ width: 112 }}>
        <label className="row" style={{ justifyContent: 'center', gap: 4, marginBottom: 6 }}><input className="cell" style={{ width: 66 }} inputMode="numeric" aria-label={t('Grams')} value={grams || ''} onChange={(e) => onGrams(Math.min(3000, Number(e.target.value.replace(/\D/g, ''))))} /><b>g</b></label>
        <span className="row" style={{ gap: 8 }}><Btn fill aria-label={t('Less grams')} onClick={() => onGrams(Math.max(5, grams - 10))}>−</Btn><Btn fill aria-label={t('More grams')} onClick={() => onGrams(grams + 10)}>+</Btn></span>
      </span>
    </div>
    <div className="cols4" style={{ gap: 6, marginTop: 8 }}>
      {([['Protein', macros.protein], ['Carbs', macros.carbs], ['Fat', macros.fat], ['Sugar', macros.sugar]] as const).map(([n, v]) => <span key={n} className="nowrap"><span className="sm" style={{ display: 'block' }}>{say(n, 'short')}</span><Num size={22}>{loose(g1(v))}</Num> <span style={{ fontSize: 13 }}>g</span>{n === 'Sugar' && approx && <span className="sm" style={{ display: 'block' }}>{t('approx.')}</span>}</span>)}
    </div>
  </Card>
);
