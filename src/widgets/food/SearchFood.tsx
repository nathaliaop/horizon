import { say, t } from '@/i18n';
import { useMemo, useState } from 'react';
import type { Food } from '@/domain/catalog/foods';
import { portionOf, searchFoods } from '@/domain/nutrition';
import { Icon } from '@/ui/icons';
import { Card, Popup } from '@/ui/kit';
import { AddTo, Portion, type AddProps } from './parts';

const FoodPortion = ({ food, meal, onAdd, onBack, onClose }: AddProps & { food: Food; onBack: () => void }) => {
  const [grams, setGrams] = useState(food.portion);
  const macros = portionOf(food.per100, grams);
  return (
    <Popup label={say(food.name)} onClose={onClose} head={<button type="button" className="row grow back" aria-label={t('Back to the search')} onClick={onBack}><Icon name="left" />{t('Search|noun')}</button>}>
      <Portion name={say(food.name)} macros={macros} approx={food.approx} grams={grams} onGrams={setGrams} />
      <AddTo meal={meal} disabled={!grams} onClick={() => onAdd([{ name: food.name, grams, source: food.source, ...(food.approx ? { approx: food.approx } : {}), ...macros }])} />
    </Popup>
  );
};

/** As many as anyone scrolls through. */
const SHOWN = 60;
/** Only the search bar and the foods, all per 100 g so they compare fairly. The usual portion comes after a food is picked. */
export const SearchFood = (props: AddProps) => {
  const [query, setQuery] = useState('');
  const [food, setFood] = useState<Food | null>(null);
  const found = useMemo(() => searchFoods(query), [query]);
  if (food) return <FoodPortion key="portion" {...props} food={food} onBack={() => setFood(null)} />;
  return (
    <Popup key="list" label={t('Add food')} onClose={props.onClose} head={<input className="field grow" type="search" placeholder={t('Search food')} aria-label={t('Search foods in English or Portuguese')} value={query} onChange={(e) => setQuery(e.target.value)} />}>
      <Card className="foods">
        {found.length > 0 && <p className="sm muted" style={{ textAlign: 'right' }}>{t('Per 100 g')}</p>}
        {found.slice(0, SHOWN).map((f) => <button key={f.id} type="button" className="line" onClick={() => setFood(f)}><span className="grow name">{say(f.name)}</span><span className="sm muted nowrap">{Math.round(f.per100.kcal)} kcal</span></button>)}
        {found.length > SHOWN && <p className="sm muted">{t('{n} more. Type another word to narrow it down.', { n: found.length - SHOWN })}</p>}
        {!found.length && <p>{t('Nothing with that name yet. Try the barcode, or describe it in AI Meal.')}</p>}
      </Card>
    </Popup>
  );
};
