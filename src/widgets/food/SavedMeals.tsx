import { say, t } from '@/i18n';
import { useState } from 'react';
import { SAVED_MEALS } from '@/domain/catalog/foods';
import { Card, Check, Popup } from '@/ui/kit';
import { AddTo, type AddProps } from './parts';

/** A plain list, like the search: any meal can join it without needing a drawing. */
export const SavedMeals = ({ meal, onAdd, onClose }: AddProps) => {
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = SAVED_MEALS.filter((m) => picked.includes(m.id));
  return (
    <Popup title={t('Saved meals')} label={t('Saved meals')} onClose={onClose}>
      <Card className="foods">{SAVED_MEALS.map((m) => {
        const on = picked.includes(m.id);
        return (
          <button key={m.id} type="button" className="line" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== m.id) : [...picked, m.id])}>
            <span className="grow"><b className="name" style={{ display: 'block' }}>{say(m.name)}</b><span className="sm muted">{say(m.detail)}</span></span>
            <span className="sm muted nowrap" style={{ textAlign: 'right' }}>{m.kcal} kcal<br />{t('{n} g protein', { n: m.protein })}</span><Check on={on} />
          </button>
        );
      })}</Card>
      <AddTo meal={meal} disabled={!chosen.length} onClick={() => onAdd(chosen.map(({ id: _i, detail: _d, ...m }) => ({ ...m, source: 'Saved' as const })))} />
    </Popup>
  );
};
