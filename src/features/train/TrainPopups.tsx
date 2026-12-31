import { loose, num, say, t } from '@/i18n';
import { removeCardio, toggleRepeatWeek } from '@/domain/actions';
import { roundsText, RUN_PLAN } from '@/domain/catalog/running';
import { dayName, monthDay } from '@/domain/dates';
import { recentCardio, type DatedCardio } from '@/domain/run';
import type { CardioLog } from '@/domain/types';
import { run, useHorizon } from '@/state/store';
import { Card, Check, Popup, Switch } from '@/ui/kit';

type Close = { onClose: () => void };

export const PlanPopup = ({ onClose }: Close) => {
  const { state } = useHorizon();
  return (
    <Popup title={t('The plan')} label={t('The plan')} onClose={onClose}>
      <p style={{ margin: '0 4px' }}>{t('Twelve weeks to a first 5K, then 24 more in which only Sunday grows, up to 18 km.')} {t('Each line is one run, done after lifting on Monday, Tuesday and Friday. Thursday is the hard day. From week 13 the third run is long, and moves to Sunday.')}</p>
      <Card><div className="between" style={{ alignItems: 'center' }}><span className="grow"><b>{t('Repeat this week')}</b><span className="sm muted" style={{ display: 'block' }}>{t('Stay on week {n} next Monday.', { n: state.run.week })}</span></span><Switch label={t('Repeat this week')} on={state.run.repeat} onToggle={() => run(toggleRepeatWeek)} /></div></Card>
      <Card>{RUN_PLAN.map((w) => (
        <div key={w.week} className="line" aria-current={w.week === state.run.week ? 'step' : undefined}>
          <span className="grow"><span className="name">{t('Week {n}', { n: w.week })}{w.week === state.run.week ? ` · ${t('you are here')}` : ''}</span><span className="sub">{w.long ? t('Sunday: {n} min, about {x} km', { n: w.long.minutes, x: loose(w.long.km) }) : roundsText(w)}</span></span>{w.week < state.run.week && <Check on />}
        </div>))}</Card>
      <Card title={t('Then, until the race')}>
        <ul className="plain"><li>{t('Sundays go between 10 and 18 km, so you keep it without wearing yourself out.')}</li>
          <li>{t('The last 18 km is three weeks before the race.')}</li><li>{t('2 weeks before: about {x} km', { x: loose(11.5) })}</li><li>{t('1 week before: about {x} km', { x: loose(7.5) })}</li><li>{t('Race week: two short jogs, one light session, then the 18 km.')}</li></ul>
      </Card>
    </Popup>
  );
};
const said = (c: CardioLog) => [c.played && (c.activity === 'Wii Sports' ? say(c.played, 'wii') : c.played), `${c.minutes} min`, c.km && `${num(c.km, 1)} km`, c.bpm && `${c.bpm} bpm`, say(c.effort, 'effort').toLowerCase()].filter(Boolean).join(' · ');
/** One finished session in a line. On its own card, today's can still be undone. */
export const Finished = ({ log, fixed }: { log: DatedCardio; fixed?: boolean }) => {
  const { today } = useHorizon();
  return (
    <div className="line finished"><span className="grow"><span className="name">{fixed ? said(log) : say(log.title)}</span><span className="sub">{dayName(log.date)}, {monthDay(log.date)}</span>{!fixed && <span className="sub">{said(log)}</span>}</span>
      {fixed && log.date === today && <button type="button" className="link sm" onClick={() => run(removeCardio(log.date, log.id))}>{t('Undo')}</button>}</div>
  );
};
export const PastRunsPopup = ({ onClose }: Close) => {
  const { state } = useHorizon();
  const logs = recentCardio(state, 30);
  return (
    <Popup title={t('Past runs')} label={t('Past runs')} onClose={onClose}>
      <Card>{logs.map((c) => <Finished key={c.id} log={c} />)}
        {!logs.length && <p className="muted">{t('Your first walk will show up here.')}</p>}</Card>
    </Popup>
  );
};
