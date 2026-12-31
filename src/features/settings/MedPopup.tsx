import { say, t } from '@/i18n';
import { useState } from 'react';
import * as act from '@/domain/actions';
import { brewOf, EVERY_DAY } from '@/domain/catalog/meds';
import { addDays, dayName, dayShort, MONDAY } from '@/domain/dates';
import type { Med } from '@/domain/types';
import { run } from '@/state/store';
import { Icon } from '@/ui/icons';
import { Btn, Popup } from '@/ui/kit';
import { TimePopup } from '@/ui/TimePopup';

/** A new med, or one they already have. Its elixir and its skill come from the name. */
export const MedPopup = ({ med, onClose }: { med: Med | null; onClose: () => void }) => {
  const was = med ? say(med.name) : '';
  const [name, setName] = useState(was);
  const [days, setDays] = useState<readonly number[]>(med?.days ?? EVERY_DAY);
  const [time, setTime] = useState(med?.time ?? '08:00');
  const [clock, setClock] = useState(false);
  const typed = name.trim();
  const same = med && typed === was;
  const brew = same ? med : brewOf(typed);
  const save = () => {
    const part = { name: same ? med.name : typed, elixir: brew.elixir, skill: brew.skill, days: [...days].sort(), time };
    run(med ? act.updateMed(med.id, part) : act.addMed({ ...part, remind: true }));
    onClose();
  };
  const title = med ? was : t('Add med');
  return (
    <Popup title={title} label={title} onClose={onClose}>
      <input className="field" placeholder={t('Name')} aria-label={t('Name')} value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} />
      <div className="days" role="group" aria-label={t('Days')}>{EVERY_DAY.map((d) => { const on = days.includes(d); const key = addDays(MONDAY, d); return (
        <button key={d} type="button" aria-pressed={on} aria-label={dayName(key)} onClick={() => setDays(on ? days.filter((x) => x !== d) : [...days, d])}>{dayShort(key)}</button>); })}</div>
      <div className="row"><span className="grow">{t('Time|clock')}</span><button type="button" className="field" style={{ width: 110, textAlign: 'center' }} aria-label={`${t('Time|clock')}: ${time}`} onClick={() => setClock(true)}>{time}</button></div>
      {clock && <TimePopup title={t('Time|clock')} value={time} tone="aqua" onSet={setTime} onClose={() => setClock(false)} />}
      <Btn kind="main" big disabled={!typed || !days.length} onClick={save}>{med ? t('Save') : t('Add')}</Btn>
      {med && <Btn kind="soft" onClick={() => { run(act.removeMed(med.id)); onClose(); }}><Icon name="trash" size={18} />{t('Remove')}</Btn>}
    </Popup>
  );
};
