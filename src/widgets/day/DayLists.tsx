import { say, t } from '@/i18n';
import { setMove, toggleCare, toggleMed } from '@/domain/actions';
import { weekday } from '@/domain/dates';
import { getMine } from '@/domain/mine';
import { movesFor } from '@/domain/catalog/workouts';
import { daysOf, medsDue, morningPlan, moveSets } from '@/domain/day';
import type { CareId } from '@/domain/types';
import { useDay } from '@/state/day';
import { go } from '@/state/router';
import { Check, CheckLine } from '@/ui/kit';

const CARE: readonly { id: CareId; name: string; sub?: string; when: string }[] = [
  { id: 'morning', name: 'Morning skincare', when: 'AM' },
  { id: 'evening', name: 'Evening skincare', when: 'PM' },
  { id: 'meditation', name: 'Meditation', sub: '10 min · mindfulness', when: 'Daily' },
];

export const useMeds = () => {
  const { state, day, on } = useDay();
  const due = medsDue(state, on);
  return { due, taken: due.filter((m) => day.meds.includes(m.id)).length };
};
export const MedList = () => {
  const { state, day, past, run } = useDay();
  const { due } = useMeds();
  return <>
    {due.map((m) => <CheckLine key={m.id} name={say(m.name)} sub={daysOf(m)} side={m.time} on={day.meds.includes(m.id)} onToggle={() => run(toggleMed(m.id))} />)}
    {state.meds.length > 0 && !due.length && <p className="muted">{t(past ? 'Nothing to take that day.' : 'Nothing to take today.')}</p>}
    {!state.meds.length && <button type="button" className="line" onClick={() => go('settings', 'reminders')}><span className="grow muted">{t('Nothing here yet')}</span><b className="nowrap">{t('Add in Settings')} ›</b></button>}
  </>;
};
/** The morning's Outlive moves. They have timers, so the line opens them instead of ticking. */
const MorningMoves = () => {
  const { state, day, on, past, run } = useDay();
  const moves = movesFor(weekday(on), morningPlan(state, on).moves);
  const done = moves.every((m) => !moveSets(day, m.id).includes(false));
  const names = moves.map((m) => say(m.name)).join(' · ');
  // On a day gone by there is nothing left to time.
  if (past) return <CheckLine name={t('Outlive moves')} sub={names} side={say('AM')} on={done} onToggle={() => { for (const m of moves) run(setMove(m.id, moveSets(day, m.id).map(() => !done))); }} />;
  return (
    <button type="button" className="line" onClick={() => go('stability')}>
      <span className="grow"><span className="name">{t('Outlive moves')}</span><span className="sub">{names}</span></span>
      {done ? <><span className="sm muted">{say('AM')}</span><span role="img" aria-label={t('session done')}><Check on /></span></> : <b className="nowrap">{t('Start')} ›</b>}
    </button>
  );
};
export const CareList = () => {
  const { day, run } = useDay();
  return <><MorningMoves />{CARE.map((c) => <CheckLine key={c.id} name={say(c.name)} sub={say(getMine().care[c.id] ?? c.sub ?? '')} side={say(c.when)} on={day.care.includes(c.id)} onToggle={() => run(toggleCare(c.id))} />)}</>;
};
