import { say, t } from '@/i18n';
import { useState } from 'react';
import { MEALS, type FoodEntry, type MealName } from '@/domain/types';
import { useDay } from '@/state/day';
import { Icon, type IconName } from '@/ui/icons';
import { Btn, Popup } from '@/ui/kit';
import { AddFood, type FoodWay } from './AddFood';
import { FoodPopup } from './FoodPopup';
import { Plates } from './Plates';

const WAYS: readonly { way: FoodWay; icon: IconName }[] = [{ way: 'Search', icon: 'search' }, { way: 'Barcode', icon: 'code' }, { way: 'Saved', icon: 'mark' }, { way: 'AI Meal', icon: 'cam' }];

/** The four meals of a day, each with its photos, its foods and a plus. */
export const Meals = () => {
  const { day } = useDay();
  const [adding, setAdding] = useState<{ way: FoodWay; meal: MealName } | null>(null);
  /** The meal whose plus was tapped, while its ways to add are open. */
  const [into, setInto] = useState<MealName | null>(null);
  const [editing, setEditing] = useState<{ food: FoodEntry; meal: MealName; index: number } | null>(null);
  return <>
    {MEALS.map((name) => {
      const items = day.meals[name] ?? [];
      return (
        <section key={name} className="card">
          <div className="row"><h2 className="grow">{say(name)}</h2><Btn square aria-label={t('Add to {meal}', { meal: say(name).toLowerCase() })} onClick={() => setInto(name)}><Icon name="plus" size={20} weight={2.6} /></Btn></div>
          <Plates meal={name} />
          {items.map((f, index) => (
            <button key={f.id} type="button" className="line food" onClick={() => setEditing({ food: f, meal: name, index })}>
              <span className="grow">{say(f.name)} <span className="sm muted">{Math.round(f.grams)} g{f.sugar >= 1 ? ` · ${t(f.approx ? 'approx. {n} g sugar' : '{n} g sugar', { n: Math.round(f.sugar) })}` : ''}</span></span><span>{Math.round(f.kcal)}</span>
            </button>
          ))}
        </section>
      );
    })}
    {editing && <FoodPopup {...editing} onClose={() => setEditing(null)} />}
    {into && <Popup title={t('Add to {meal}', { meal: say(into).toLowerCase() })} label={t('Add to {meal}', { meal: say(into).toLowerCase() })} onClose={() => setInto(null)}>
      <div className="ways">
        {WAYS.map((w) => <button key={w.way} type="button" className="way" onClick={() => { setAdding({ way: w.way, meal: into }); setInto(null); }}><Icon name={w.icon} size={30} weight={2} />{say(w.way)}</button>)}
      </div>
    </Popup>}
    {adding && <AddFood way={adding.way} meal={adding.meal} onClose={() => setAdding(null)} />}
  </>;
};
