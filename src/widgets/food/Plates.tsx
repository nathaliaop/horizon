import { say, t } from '@/i18n';
import { useEffect, useState } from 'react';
import type { MealName, Plate } from '@/domain/types';
import { photos } from '@/ports/photos';
import { useDay } from '@/state/day';
import { dropPlate } from '@/state/plates';
import { Icon } from '@/ui/icons';
import { Btn, Popup } from '@/ui/kit';

/** The picture, or a small camera while it is not on this device. */
const Shown = ({ id, name }: { id: string; name: string }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let mine: string | null = null;
    let gone = false;
    void photos.one(id).then((shot) => { if (shot && !gone) setUrl(mine = URL.createObjectURL(shot.blob)); }, () => undefined);
    return () => { gone = true; if (mine) URL.revokeObjectURL(mine); };
  }, [id]);
  return url ? <img src={url} alt={name} /> : <span role="img" aria-label={t('This photo is not on this device.')}><Icon name="cam" /></span>;
};

/** The photos of a meal, above its foods. A small clock marks one that the AI has not seen yet, a plus one where it found no food; the words are a tap away. */
export const Plates = ({ meal }: { meal: MealName }) => {
  const { day, on } = useDay();
  const [open, setOpen] = useState<Plate | null>(null);
  const plates = (day.plates ?? []).filter((p) => p.meal === meal);
  if (!plates.length) return null;
  const name = t('Photo of {meal}', { meal: say(meal).toLowerCase() });
  const said = (p: Plate) => (p.look === 'wait' ? t('Waiting for internet') : t('No food found. Add it with the plus.'));
  return <>
    <div className="plates">{plates.map((p) => (
      <button key={p.id} type="button" aria-label={p.look ? `${name}. ${said(p)}` : name} data-look={p.look} onClick={() => setOpen(p)}>
        <Shown id={p.id} name={name} />
        {p.look && <i aria-hidden="true"><Icon name={p.look === 'wait' ? 'wait' : 'plus'} size={16} weight={2.6} /></i>}
      </button>))}
    </div>
    {open && <Popup title={say(meal)} label={name} onClose={() => setOpen(null)}>
      <div className="shot big"><Shown id={open.id} name={name} /></div>
      {open.text && <p style={{ margin: '0 4px' }}>{open.text}</p>}
      {open.look && <p style={{ margin: '0 4px' }}>{said(open)}</p>}
      <Btn big onClick={() => { dropPlate(on, open.id); setOpen(null); }}><Icon name="trash" size={20} />{t('Remove photo')}</Btn>
    </Popup>}
  </>;
};
