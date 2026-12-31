import { say, t } from '@/i18n';
import { useState } from 'react';
import { checkIn, toggleNote } from '@/domain/actions';
import { BODY_NOTES } from '@/domain/types';
import { useDay } from '@/state/day';
import { Icon } from '@/ui/icons';
import { Btn, Card, Check, Seg } from '@/ui/kit';

/** Three questions and a few notes. Done folds it into one line with a tick, which opens it again. `whole` is for where there is room: it never folds, and the tick sits beside the title. */
export const CheckInCard = ({ whole }: { whole?: boolean }) => {
  const { day, run } = useDay();
  const { mood, stress, energy } = day.checkIn;
  const done = !!mood && !!stress && !!energy;
  const [open, setOpen] = useState(!done);
  if (done && !open && !whole) return (
    <section className="card fold"><h2><button type="button" className="row" aria-expanded={false} onClick={() => setOpen(true)}>
      <span className="grow">{t('Check-in')}<span className="sm">{[say(mood, 'mood'), say(stress, 'stress'), say(energy, 'energy'), ...day.notes.map((n) => say(n))].join(' · ')}</span></span><span role="img" aria-label={t('Check-in complete')}><Check on /></span>
    </button></h2></section>
  );
  return (
    <Card title={t('Check-in')} side={whole && done ? <span role="img" aria-label={t('Check-in complete')}><Check on /></span> : undefined}>
      <div className="stack">
        <span><b>{t('Mood')}</b> <span className="muted">{t('how you feel inside')}</span></span><Seg label={t('Mood')} options={(['Low', 'Steady', 'Good', 'Great'] as const).map((value) => ({ value, label: say(value, 'mood') }))} value={mood} onPick={(x) => run(checkIn({ mood: x }))} />
        <span><b>{t('Stress')}</b> <span className="muted">{t('how much pressure you feel')}</span></span><Seg label={t('Stress')} options={(['Calm', 'Tense', 'High'] as const).map((value) => ({ value, label: say(value, 'stress') }))} value={stress} onPick={(x) => run(checkIn({ stress: x }))} />
        <span><b>{t('Energy')}</b> <span className="muted">{t('how awake your body is')}</span></span><Seg label={t('Energy')} options={(['Sleepy', 'Steady', 'Alert'] as const).map((value) => ({ value, label: say(value, 'energy') }))} value={energy} onPick={(x) => run(checkIn({ energy: x }))} />
        <span>{t('Anything from your body?')}</span>
        <div className="chips">{BODY_NOTES.map((n) => <button key={n} type="button" className="chip" aria-pressed={day.notes.includes(n)} onClick={() => run(toggleNote(n))}>{say(n)}</button>)}
          {!whole && <Btn kind="main" style={{ marginLeft: 'auto' }} disabled={!done} onClick={() => setOpen(false)}><Icon name="check" size={18} weight={3} />{t('Done')}</Btn>}</div>
      </div>
    </Card>
  );
};
